import type {
  AccommodationCategory,
  AvailabilityStatus,
  FurnishingLevel,
  GenderPreference,
  RentalBasis,
} from "@/types/marketplace";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatInr(amount: number): string {
  return inrFormatter.format(amount);
}

export function getCategoryLabel(category: AccommodationCategory): string {
  switch (category) {
    case "pg":
      return "PG Accommodation";
    case "flat":
      return "Flat";
    case "residential_mess":
      return "Residential Mess";
  }
}

export function getCategoryShortLabel(category: AccommodationCategory): string {
  switch (category) {
    case "pg":
      return "PG";
    case "flat":
      return "Flat";
    case "residential_mess":
      return "Residential Mess";
  }
}

export function getRentalBasisLabel(basis: RentalBasis): string {
  switch (basis) {
    case "per_bed_monthly":
      return "/ bed / month";
    case "per_room_monthly":
      return "/ room / month";
    case "per_unit_monthly":
      return "/ unit / month";
  }
}

export function getGenderLabel(pref: GenderPreference): string {
  switch (pref) {
    case "male":
      return "Boys / Men";
    case "female":
      return "Girls / Women";
    case "co_ed":
      return "Co-ed";
    case "any":
      return "Open to all";
  }
}

export function getFurnishingLabel(level: FurnishingLevel): string {
  switch (level) {
    case "furnished":
      return "Furnished";
    case "semi_furnished":
      return "Semi-furnished";
    case "unfurnished":
      return "Unfurnished";
  }
}

export function getAvailabilityLabel(
  status: AvailabilityStatus,
  availableCount?: number
): string {
  switch (status) {
    case "available":
      return availableCount && availableCount > 0
        ? `${availableCount} ${availableCount === 1 ? "spot" : "spots"} available`
        : "Available";
    case "limited":
      return availableCount && availableCount > 0
        ? `Only ${availableCount} left`
        : "Limited availability";
    case "waitlist":
      return "Waitlist open";
    case "full":
      return "Currently full";
  }
}

export const RESIDENTIAL_MESS_NOTICE =
  "Residential mess listings on Mission X represent basic accommodation. Food, furniture, internet, and electricity are not automatically included unless explicitly listed below.";
