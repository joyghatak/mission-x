export type AccommodationCategory = "pg" | "flat" | "residential_mess";

export type RentalBasis =
  | "per_bed_monthly"
  | "per_room_monthly"
  | "per_unit_monthly";

export type GenderPreference = "male" | "female" | "co_ed" | "any";

export type FurnishingLevel = "furnished" | "semi_furnished" | "unfurnished";

export type AvailabilityStatus = "available" | "limited" | "waitlist" | "full";

export type SortOption =
  | "recommended"
  | "rent_asc"
  | "rent_desc"
  | "newest";

export interface PropertyPhoto {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  isPrimary?: boolean;
}

export interface ListingUnit {
  id: string;
  label: string;
  occupancyType: string;
  rentAmountInr: number;
  rentalBasis: RentalBasis;
  securityDepositInr?: number | null;
  availableCount: number;
  availabilityStatus: AvailabilityStatus;
  furnishing?: FurnishingLevel;
  notes?: string;
}

export interface ChargeItem {
  id: string;
  label: string;
  amountInr?: number | null;
  frequency: "one_time" | "monthly" | "as_per_usage" | "included";
  note?: string;
}

export interface MealPlanInfo {
  includedInRent: boolean;
  monthlyChargeInr?: number | null;
  mealsPerDay?: number;
  summary: string;
}

export interface PublicPropertySummary {
  id: string;
  name: string;
  category: AccommodationCategory;
  /** Public-safe neighbourhood/area label only. Never an exact private address. */
  areaLabel: string;
  cityLabel: string;
  nearestInstitution?: string;
  distanceLabel?: string;
  startingRentInr: number;
  rentalBasis: RentalBasis;
  genderPreference: GenderPreference;
  availabilityStatus: AvailabilityStatus;
  availableUnitsCount: number;
  coverPhoto: PropertyPhoto;
  highlightAmenities: string[];
  isPreviewData?: boolean;
}

export interface PublicPropertyDetail extends PublicPropertySummary {
  description: string;
  photos: PropertyPhoto[];
  units: ListingUnit[];
  amenities: string[];
  charges: ChargeItem[];
  mealPlan?: MealPlanInfo | null;
  houseRules: string[];
  listedUpdatedLabel?: string;
}

export interface SearchFilterState {
  query: string;
  category: AccommodationCategory | "all";
  minRentInr?: number;
  maxRentInr?: number;
  gender: GenderPreference | "all";
  onlyAvailable: boolean;
  sortBy: SortOption;
}

export type InquiryEligibilityState =
  | { status: "eligible"; remainingToday: number; dailyLimit: number }
  | { status: "unauthenticated" }
  | { status: "phone_unconfirmed" }
  | { status: "student_unverified" }
  | { status: "daily_limit_reached"; dailyLimit: number }
  | { status: "own_listing" }
  | { status: "listing_unavailable" };

export interface ContactInquiryPayload {
  propertyId: string;
  unitId?: string;
  moveInMonth: string;
  message: string;
}

export interface UserSessionSummary {
  isAuthenticated: boolean;
  fullName?: string;
  email?: string;
  role?: "student" | "owner" | "admin";
  isAuthorizedOwner?: boolean;
}

export interface StudentAccountProfile {
  fullName: string;
  email: string;
  emailConfirmed: boolean;
  phoneMasked?: string;
  phoneConfirmed: boolean;
  institutionName?: string;
  studentVerificationStatus: "verified" | "pending" | "not_started";
  accountStatus: "active" | "restricted";
  dailyInquiriesUsed: number;
  dailyInquiriesLimit: number;
  isAuthorizedOwner: boolean;
  isPreviewData?: boolean;
}

export interface AccountInquiryRecord {
  id: string;
  propertyId: string;
  propertyName: string;
  areaLabel: string;
  category: AccommodationCategory;
  submittedAtLabel: string;
  status: "sent" | "viewed" | "responded" | "closed";
  unitLabel?: string;
}

export interface OwnerListingSummary {
  id: string;
  name: string;
  category: AccommodationCategory;
  areaLabel: string;
  publishStatus: "active" | "draft" | "paused";
  totalUnits: number;
  availableUnits: number;
  startingRentInr: number;
  rentalBasis: RentalBasis;
  inquiryCount: number;
}

export interface OwnerInquiryItem {
  id: string;
  propertyName: string;
  unitLabel?: string;
  studentFirstName: string;
  institutionLabel?: string;
  moveInMonth: string;
  receivedAtLabel: string;
  status: "new" | "replied" | "archived";
}
