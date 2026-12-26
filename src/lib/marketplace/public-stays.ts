import "server-only";

import { createClient } from "@/lib/supabase/server";

type PropertyType = "pg" | "flat" | "residential_mess";

type PropertyRecord = {
  id: string;
  property_type: PropertyType;
  title: string;
  description: string | null;
  locality: string;
  city: string;
  state: string;
  public_landmark: string | null;
  published_at: string | null;
};

type UnitRecord = {
  id: string;
  property_id: string;
  label: string;
  description: string | null;
  rental_basis: "per_bed" | "per_room" | "entire_property";
  base_rent_inr: number | string;
  expected_occupants: number;
  available_inventory: number;
  gender_policy: string;
  food_policy: string;
  has_ac: boolean;
};

type PhotoRecord = {
  id: string;
  property_id: string;
  storage_path: string;
  caption: string | null;
  sort_order: number;
  is_primary: boolean;
};

export type PublicStay = {
  id: string;
  propertyType: PropertyType;
  title: string;
  description: string | null;
  locality: string;
  city: string;
  state: string;
  publicLandmark: string | null;
  units: UnitRecord[];
  photos: { id: string; url: string; caption: string | null; isPrimary: boolean }[];
  coverImage: string | null;
};

export type PublicStayFilters = {
  query?: string;
  category?: PropertyType | "all";
  propertyId?: string;
  limit?: number;
};

export async function getPublicStays(filters: PublicStayFilters = {}) {
  const supabase = await createClient();

  let propertyQuery = supabase
    .from("public_properties")
    .select("id, property_type, title, description, locality, city, state, public_landmark, published_at")
    .order("published_at", { ascending: false })
    .limit(filters.propertyId ? 1 : 100);

  if (filters.propertyId) {
    propertyQuery = propertyQuery.eq("id", filters.propertyId);
  }

  if (filters.category && filters.category !== "all") {
    propertyQuery = propertyQuery.eq("property_type", filters.category);
  }

  const { data: propertyData, error: propertyError } = await propertyQuery;
  if (propertyError) {
    return { stays: [] as PublicStay[], error: true };
  }

  const properties = (propertyData ?? []) as PropertyRecord[];
  if (properties.length === 0) {
    return { stays: [] as PublicStay[], error: false };
  }

  const propertyIds = properties.map((property) => property.id);

  const [unitResult, photoResult] = await Promise.all([
    supabase
      .from("public_listing_units")
      .select("id, property_id, label, description, rental_basis, base_rent_inr, expected_occupants, available_inventory, gender_policy, food_policy, has_ac")
      .in("property_id", propertyIds)
      .order("base_rent_inr", { ascending: true }),
    supabase
      .from("property_photos")
      .select("id, property_id, storage_path, caption, sort_order, is_primary")
      .eq("bucket_id", "property-photos")
      .eq("status", "approved")
      .in("property_id", propertyIds)
      .order("is_primary", { ascending: false })
      .order("sort_order", { ascending: true }),
  ]);

  if (unitResult.error || photoResult.error) {
    return { stays: [] as PublicStay[], error: true };
  }

  const unitsByProperty = new Map<string, UnitRecord[]>();
  for (const unit of (unitResult.data ?? []) as UnitRecord[]) {
    const current = unitsByProperty.get(unit.property_id) ?? [];
    current.push(unit);
    unitsByProperty.set(unit.property_id, current);
  }

  const photosByProperty = new Map<string, PhotoRecord[]>();
  for (const photo of (photoResult.data ?? []) as PhotoRecord[]) {
    const current = photosByProperty.get(photo.property_id) ?? [];
    current.push(photo);
    photosByProperty.set(photo.property_id, current);
  }

  const stays = properties
    .map((property): PublicStay => {
      const units = unitsByProperty.get(property.id) ?? [];
      const photoRows = photosByProperty.get(property.id) ?? [];
      const photos = photoRows.map((photo) => ({
        id: photo.id,
        url: supabase.storage.from("property-photos").getPublicUrl(photo.storage_path).data.publicUrl,
        caption: photo.caption,
        isPrimary: photo.is_primary,
      }));

      return {
        id: property.id,
        propertyType: property.property_type,
        title: property.title,
        description: property.description,
        locality: property.locality,
        city: property.city,
        state: property.state,
        publicLandmark: property.public_landmark,
        units,
        photos,
        coverImage: photos[0]?.url ?? null,
      };
    })
    .filter((stay) => stay.units.length > 0);

  const query = filters.query?.trim().toLocaleLowerCase("en-IN");
  const matchingStays = query
    ? stays.filter((stay) =>
        [stay.title, stay.locality, stay.city, stay.publicLandmark ?? ""]
          .join(" ")
          .toLocaleLowerCase("en-IN")
          .includes(query)
      )
    : stays;

  return {
    stays: matchingStays.slice(0, Math.max(1, filters.limit ?? 24)),
    error: false,
  };
}
