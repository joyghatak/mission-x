import type {
  AccountInquiryRecord,
  OwnerInquiryItem,
  OwnerListingSummary,
  PublicPropertyDetail,
  PublicPropertySummary,
  StudentAccountProfile,
} from "@/types/marketplace";

/**
 * UI PREVIEW DATA ONLY — NOT PRODUCTION OR VERIFIED RECORDS.
 * Replace with live Supabase queries during backend integration.
 */

function makeArchitecturalPlaceholder(
  label: string,
  accent: string,
  bg: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <rect width="800" height="600" fill="${bg}"/>
    <rect x="64" y="88" width="672" height="424" rx="16" fill="#ffffff" stroke="#d0d5dd" stroke-width="2"/>
    <rect x="104" y="136" width="260" height="170" rx="8" fill="${accent}" fill-opacity="0.14"/>
    <rect x="392" y="136" width="304" height="76" rx="8" fill="#f1efe9"/>
    <rect x="392" y="230" width="220" height="76" rx="8" fill="#f1efe9"/>
    <rect x="104" y="336" width="592" height="132" rx="8" fill="#f7f6f2"/>
    <text x="104" y="556" font-family="system-ui, sans-serif" font-size="22" font-weight="600" fill="#475467">${label} · UI Preview Image</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const PREVIEW_KOLKATA_HUBS = [
  {
    slug: "uem-kolkata",
    name: "UEM Kolkata & Action Area III",
    zone: "New Town",
    query: "UEM Kolkata",
    subtitle: "PGs, shared flats, and residential mess rooms within daily commute distance.",
  },
  {
    slug: "new-town",
    name: "New Town Action Area I & II",
    zone: "New Town",
    query: "New Town",
    subtitle: "Well-connected residential blocks near Axis Mall and Technopolis.",
  },
  {
    slug: "salt-lake",
    name: "Salt Lake Sector V & Karunamoyee",
    zone: "Bidhannagar",
    query: "Salt Lake",
    subtitle: "Metro-accessible student stays near colleges and tech corridors.",
  },
  {
    slug: "rajarhat",
    name: "Rajarhat & Chinar Park",
    zone: "North-East Kolkata",
    query: "Rajarhat",
    subtitle: "Budget-friendly flats and basic residential mess accommodations.",
  },
];

export const PREVIEW_PROPERTY_DETAILS: PublicPropertyDetail[] = [
  {
    id: "preview-nt-pg-01",
    name: "Sample Residency — Action Area III",
    category: "pg",
    areaLabel: "Action Area III, New Town",
    cityLabel: "Kolkata",
    nearestInstitution: "UEM Kolkata",
    distanceLabel: "Approx. 1.2 km",
    startingRentInr: 7500,
    rentalBasis: "per_bed_monthly",
    genderPreference: "male",
    availabilityStatus: "available",
    availableUnitsCount: 4,
    coverPhoto: {
      id: "p1-1",
      url: makeArchitecturalPlaceholder("Twin Sharing PG Room", "#0f5c52", "#eaf4f2"),
      alt: "Preview placeholder for a twin sharing PG room in Action Area III",
      caption: "Twin-sharing room layout (UI preview placeholder)",
      isPrimary: true,
    },
    photos: [
      {
        id: "p1-1",
        url: makeArchitecturalPlaceholder("Twin Sharing PG Room", "#0f5c52", "#eaf4f2"),
        alt: "Preview placeholder for a twin sharing PG room in Action Area III",
        caption: "Twin-sharing room layout (UI preview placeholder)",
        isPrimary: true,
      },
      {
        id: "p1-2",
        url: makeArchitecturalPlaceholder("Study Desk & Storage", "#0f5c52", "#f1efe9"),
        alt: "Preview placeholder for student study desk and wardrobe area",
        caption: "Study desk and wardrobe configuration (UI preview placeholder)",
      },
      {
        id: "p1-3",
        url: makeArchitecturalPlaceholder("Common Dining Area", "#0f5c52", "#f7f6f2"),
        alt: "Preview placeholder for shared dining space",
        caption: "Common dining space (UI preview placeholder)",
      },
    ],
    highlightAmenities: ["Wi-Fi", "Study Desk", "Power Backup"],
    description:
      "UI preview placeholder representing a structured student PG near UEM Kolkata. Exact street address and owner phone number remain private until a verified inquiry is submitted.",
    units: [
      {
        id: "u1-twin",
        label: "Twin Sharing Non-AC",
        occupancyType: "2 students per room",
        rentAmountInr: 7500,
        rentalBasis: "per_bed_monthly",
        securityDepositInr: 7500,
        availableCount: 3,
        availabilityStatus: "available",
        furnishing: "furnished",
        notes: "Includes bed, mattress, wardrobe, and study table.",
      },
      {
        id: "u1-single",
        label: "Single Occupancy AC",
        occupancyType: "1 student per room",
        rentAmountInr: 12500,
        rentalBasis: "per_bed_monthly",
        securityDepositInr: 12500,
        availableCount: 1,
        availabilityStatus: "limited",
        furnishing: "furnished",
      },
    ],
    amenities: [
      "High-speed Wi-Fi",
      "Individual study desk",
      "Filtered drinking water",
      "Power backup",
      "CCTV in common corridors",
    ],
    charges: [
      {
        id: "c1-elec",
        label: "Electricity (AC rooms)",
        frequency: "as_per_usage",
        note: "Sub-meter reading split by room occupants.",
      },
      {
        id: "c1-dep",
        label: "Refundable security deposit",
        amountInr: 7500,
        frequency: "one_time",
        note: "Equivalent to one month's rent.",
      },
    ],
    mealPlan: {
      includedInRent: false,
      monthlyChargeInr: 3200,
      mealsPerDay: 2,
      summary: "Optional weekday breakfast and dinner tiffin plan available separately.",
    },
    houseRules: [
      "Valid college ID required during check-in.",
      "Quiet hours observed after 11:00 PM.",
    ],
    listedUpdatedLabel: "updated for UI preview",
    isPreviewData: true,
  },
  {
    id: "preview-sl-flat-02",
    name: "Sample 2BHK Student Flat — Sector V",
    category: "flat",
    areaLabel: "Mahishbathan, Salt Lake",
    cityLabel: "Kolkata",
    nearestInstitution: "Salt Lake Sector V Colleges",
    distanceLabel: "Approx. 1.8 km",
    startingRentInr: 14000,
    rentalBasis: "per_unit_monthly",
    genderPreference: "female",
    availabilityStatus: "limited",
    availableUnitsCount: 1,
    coverPhoto: {
      id: "p2-1",
      url: makeArchitecturalPlaceholder("2BHK Student Flat", "#1d4ed8", "#eff6ff"),
      alt: "Preview placeholder for a 2BHK student flat near Salt Lake",
      isPrimary: true,
    },
    photos: [
      {
        id: "p2-1",
        url: makeArchitecturalPlaceholder("2BHK Student Flat", "#1d4ed8", "#eff6ff"),
        alt: "Preview placeholder for a 2BHK student flat near Salt Lake",
        isPrimary: true,
      },
      {
        id: "p2-2",
        url: makeArchitecturalPlaceholder("Kitchenette & Balcony", "#1d4ed8", "#f7f6f2"),
        alt: "Preview placeholder for flat kitchenette and balcony",
      },
    ],
    highlightAmenities: ["Independent Kitchen", "Balcony", "Lift"],
    description:
      "UI preview placeholder representing a semi-furnished flat suitable for 2–3 students sharing near Salt Lake Sector V.",
    units: [
      {
        id: "u2-2bhk",
        label: "Entire 2BHK Unit",
        occupancyType: "Up to 3 students",
        rentAmountInr: 14000,
        rentalBasis: "per_unit_monthly",
        securityDepositInr: 28000,
        availableCount: 1,
        availabilityStatus: "limited",
        furnishing: "semi_furnished",
      },
    ],
    amenities: [
      "Independent kitchen",
      "Attached balcony",
      "Elevator access",
      "24x7 water supply",
    ],
    charges: [
      {
        id: "c2-maint",
        label: "Society maintenance",
        amountInr: 1200,
        frequency: "monthly",
      },
      {
        id: "c2-elec",
        label: "Electricity",
        frequency: "as_per_usage",
        note: "Paid directly per WBSEDCL/CESC bill.",
      },
    ],
    mealPlan: null,
    houseRules: [
      "11-month standard student rental agreement.",
      "No subletting without owner consent.",
    ],
    listedUpdatedLabel: "updated for UI preview",
    isPreviewData: true,
  },
  {
    id: "preview-nt-mess-03",
    name: "Sample Basic Residential Mess — Shapoorji Area",
    category: "residential_mess",
    areaLabel: "Shapoorji, New Town",
    cityLabel: "Kolkata",
    nearestInstitution: "UEM Kolkata",
    distanceLabel: "Approx. 2.1 km",
    startingRentInr: 3200,
    rentalBasis: "per_bed_monthly",
    genderPreference: "male",
    availabilityStatus: "available",
    availableUnitsCount: 5,
    coverPhoto: {
      id: "p3-1",
      url: makeArchitecturalPlaceholder("Basic Residential Mess", "#9a4a08", "#fef6ec"),
      alt: "Preview placeholder for a basic residential mess room near Shapoorji",
      isPrimary: true,
    },
    photos: [
      {
        id: "p3-1",
        url: makeArchitecturalPlaceholder("Basic Residential Mess", "#9a4a08", "#fef6ec"),
        alt: "Preview placeholder for a basic residential mess room near Shapoorji",
        isPrimary: true,
      },
    ],
    highlightAmenities: ["Basic Room Only", "Shared Bath"],
    description:
      "UI preview placeholder representing basic residential mess accommodation. Students arrange meals, furniture, internet, and electricity independently.",
    units: [
      {
        id: "u3-shared",
        label: "Shared Mess Room (Basic)",
        occupancyType: "2–3 students per room",
        rentAmountInr: 3200,
        rentalBasis: "per_bed_monthly",
        securityDepositInr: 3200,
        availableCount: 5,
        availabilityStatus: "available",
        furnishing: "unfurnished",
        notes: "Room space only; arrange bedding, internet, and food independently.",
      },
    ],
    amenities: ["Shared bathroom", "Water supply", "Bicycle parking"],
    charges: [
      {
        id: "c3-elec",
        label: "Electricity",
        frequency: "as_per_usage",
        note: "Not included in base rent.",
      },
    ],
    mealPlan: null,
    houseRules: [
      "Keep shared corridors and washrooms clean.",
      "One month's prior notice before vacating.",
    ],
    listedUpdatedLabel: "updated for UI preview",
    isPreviewData: true,
  },
];

export const PREVIEW_PROPERTIES: PublicPropertySummary[] =
  PREVIEW_PROPERTY_DETAILS.map((detail) => ({
    id: detail.id,
    name: detail.name,
    category: detail.category,
    areaLabel: detail.areaLabel,
    cityLabel: detail.cityLabel,
    nearestInstitution: detail.nearestInstitution,
    distanceLabel: detail.distanceLabel,
    startingRentInr: detail.startingRentInr,
    rentalBasis: detail.rentalBasis,
    genderPreference: detail.genderPreference,
    availabilityStatus: detail.availabilityStatus,
    availableUnitsCount: detail.availableUnitsCount,
    coverPhoto: detail.coverPhoto,
    highlightAmenities: detail.highlightAmenities,
    isPreviewData: detail.isPreviewData,
  }));

export function getPreviewPropertyById(
  id: string
): PublicPropertyDetail | undefined {
  return PREVIEW_PROPERTY_DETAILS.find((item) => item.id === id);
}

export const PREVIEW_STUDENT_ACCOUNT: StudentAccountProfile = {
  fullName: "Preview Student",
  email: "student.preview@example.edu",
  emailConfirmed: true,
  phoneMasked: "+91 ••••• ••410",
  phoneConfirmed: true,
  institutionName: "UEM Kolkata",
  studentVerificationStatus: "verified",
  accountStatus: "active",
  dailyInquiriesUsed: 1,
  dailyInquiriesLimit: 5,
  isAuthorizedOwner: true,
  isPreviewData: true,
};

export const PREVIEW_ACCOUNT_INQUIRIES: AccountInquiryRecord[] = [
  {
    id: "inq-preview-1",
    propertyId: "preview-nt-pg-01",
    propertyName: "Sample Residency — Action Area III",
    areaLabel: "Action Area III, New Town",
    category: "pg",
    submittedAtLabel: "2 days ago (preview)",
    status: "sent",
    unitLabel: "Twin Sharing Non-AC",
  },
];

export const PREVIEW_OWNER_LISTINGS: OwnerListingSummary[] = [
  {
    id: "preview-nt-pg-01",
    name: "Sample Residency — Action Area III",
    category: "pg",
    areaLabel: "Action Area III, New Town",
    publishStatus: "active",
    totalUnits: 6,
    availableUnits: 4,
    startingRentInr: 7500,
    rentalBasis: "per_bed_monthly",
    inquiryCount: 2,
  },
];

export const PREVIEW_OWNER_INQUIRIES: OwnerInquiryItem[] = [
  {
    id: "own-inq-1",
    propertyName: "Sample Residency — Action Area III",
    unitLabel: "Twin Sharing Non-AC",
    studentFirstName: "Rohan (Preview)",
    institutionLabel: "UEM Kolkata",
    moveInMonth: "2026-07",
    receivedAtLabel: "Today (preview)",
    status: "new",
  },
];
