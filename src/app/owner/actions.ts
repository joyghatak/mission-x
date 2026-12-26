"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function value(formData: FormData, key: string) {
  const item = formData.get(key);
  return typeof item === "string" ? item.trim() : "";
}

const choices = {
  propertyType: new Set(["pg", "flat", "residential_mess"]),
  rentalMode: new Set(["entire_property", "sub_units"]),
  rentalBasis: new Set(["per_bed", "per_room", "entire_property"]),
  genderPolicy: new Set(["boys", "girls", "co_ed", "any"]),
  foodPolicy: new Set(["included", "optional_paid", "student_arranged"]),
  servicePolicy: new Set(["included", "optional_paid", "student_arranged", "not_provided"]),
};

async function requireOwner() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Fowner");

  const { data: roleRows, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (error || !roleRows?.some((row) => row.role === "owner")) {
    redirect("/owner?error=owner-access");
  }

  return { supabase, user };
}

export async function requestOwnerAccessAction() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/sign-in?next=%2Fowner");

  const { error } = await supabase.rpc("request_owner_role");
  if (error) redirect("/owner?error=owner-request");

  revalidatePath("/", "layout");
  redirect("/owner?owner=ready");
}

export async function createOwnerListingDraftAction(formData: FormData) {
  const { supabase } = await requireOwner();

  const propertyType = value(formData, "property_type");
  const rentalMode = value(formData, "rental_mode");
  const rentalBasis = value(formData, "rental_basis");
  const genderPolicy = value(formData, "gender_policy");
  const foodPolicy = value(formData, "food_policy");
  const wifiPolicy = value(formData, "wifi_policy");
  const waterPolicy = value(formData, "water_policy");
  const title = value(formData, "title");
  const locality = value(formData, "locality");
  const city = value(formData, "city");
  const state = value(formData, "state");
  const exactAddress = value(formData, "exact_street_address");
  const unitLabel = value(formData, "unit_label");
  const baseRent = Number(value(formData, "base_rent_inr"));
  const expectedOccupants = Number(value(formData, "expected_occupants"));
  const roomSharingSizeValue = value(formData, "room_sharing_size");
  const roomSharingSize = roomSharingSizeValue ? Number(roomSharingSizeValue) : null;
  const totalInventory = Number(value(formData, "total_inventory"));

  if (
    !choices.propertyType.has(propertyType) ||
    !choices.rentalMode.has(rentalMode) ||
    !choices.rentalBasis.has(rentalBasis) ||
    !choices.genderPolicy.has(genderPolicy) ||
    !choices.foodPolicy.has(foodPolicy) ||
    !choices.servicePolicy.has(wifiPolicy) ||
    !choices.servicePolicy.has(waterPolicy) ||
    !Number.isSafeInteger(baseRent) ||
    !Number.isSafeInteger(expectedOccupants) ||
    !Number.isSafeInteger(totalInventory) ||
    (roomSharingSize !== null && !Number.isSafeInteger(roomSharingSize))
  ) {
    redirect("/owner?error=invalid-listing");
  }

  const { data: propertyId, error } = await supabase.rpc("create_owner_listing_draft", {
    p_property_type: propertyType,
    p_rental_mode: rentalMode,
    p_title: title,
    p_description: value(formData, "description"),
    p_locality: locality,
    p_city: city,
    p_state: state,
    p_postal_code: value(formData, "postal_code"),
    p_public_landmark: value(formData, "public_landmark"),
    p_exact_street_address: exactAddress,
    p_unit_label: unitLabel,
    p_unit_description: value(formData, "unit_description"),
    p_rental_basis: rentalBasis,
    p_base_rent_inr: baseRent,
    p_expected_occupants: expectedOccupants,
    p_room_sharing_size: roomSharingSize,
    p_total_inventory: totalInventory,
    p_gender_policy: genderPolicy,
    p_food_policy: foodPolicy,
    p_has_ac: formData.get("has_ac") === "on",
    p_wifi_policy: wifiPolicy,
    p_water_policy: waterPolicy,
  });

  if (error || !propertyId) {
    const code = error?.message?.includes("Verify your phone")
      ? "phone-required"
      : error?.message?.includes("Owner access")
        ? "owner-access"
        : "save-failed";
    redirect("/owner?error=" + code);
  }

  revalidatePath("/owner");
  redirect("/owner?created=1");
}

export async function uploadOwnerPhotosAction(formData: FormData) {
  const { supabase } = await requireOwner();
  const propertyId = value(formData, "property_id");

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(propertyId)) {
    redirect("/owner?error=invalid-property");
  }

  const { data: property, error: propertyError } = await supabase
    .from("properties")
    .select("id, publication_status")
    .eq("id", propertyId)
    .maybeSingle();

  if (propertyError || !property || !["draft", "rejected"].includes(property.publication_status)) redirect("/owner?error=invalid-property");

  const files = formData.getAll("photos").filter((item): item is File => item instanceof File && item.size > 0);
  if (files.length < 1 || files.length > 6) redirect("/owner?error=photo-count");

  const uploadedPaths: string[] = [];

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const extensionByType: Record<string, string> = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = extensionByType[file.type];

    if (!extension || file.size > 10 * 1024 * 1024) {
      // Keep earlier successful uploads because their property_photos rows already exist.
      redirect("/owner?error=invalid-photo");
    }

    const photoId = crypto.randomUUID();
    const path = propertyId + "/" + photoId + "." + extension;
    const upload = await supabase.storage.from("draft-property-photos").upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

    if (upload.error) {
      // Keep earlier successful uploads and their metadata rows intact.
      redirect("/owner?error=photo-upload");
    }

    uploadedPaths.push(path);

    const insert = await supabase.from("property_photos").insert({
      property_id: propertyId,
      bucket_id: "draft-property-photos",
      storage_path: path,
      caption: "Owner-submitted property photograph",
      sort_order: index,
      is_primary: index === 0,
      status: "draft",
    });

    if (insert.error) {
      // Remove only the current file, which has no metadata row; retain earlier
      // successful uploads so they remain reviewable and do not become broken rows.
      await supabase.storage.from("draft-property-photos").remove([path]);
      redirect("/owner?error=photo-save");
    }
  }

  revalidatePath("/owner");
  redirect("/owner?photos=uploaded");
}

export async function submitPropertyForReviewAction(formData: FormData) {
  const { supabase } = await requireOwner();
  const propertyId = value(formData, "property_id");

  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(propertyId)) {
    redirect("/owner?error=invalid-property");
  }

  const { error } = await supabase.rpc("submit_property_for_review", {
    p_property_id: propertyId,
  });

  if (error) redirect("/owner?error=submit-failed");

  revalidatePath("/owner");
  revalidatePath("/admin/review");
  redirect("/owner?submitted=1");
}
