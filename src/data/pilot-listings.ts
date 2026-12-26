export type PilotCategory = "pg" | "flat" | "residential_mess";

export interface PilotPhotoPlan {
  fileName: string;
  title: string;
  timeOfDay: string;
  scene: string;
  isAvailable: boolean;
}

export interface PilotListing {
  slug: string;
  title: string;
  category: PilotCategory;
  locality: string;
  city: "Kolkata";
  rentInr: number;
  rentalBasis: "per_bed" | "per_room";
  roomLabel: string;
  occupancy: string;
  sampleAvailability: string;
  mealPlan: string;
  furnishing: string;
  hostLabel: string;
  description: string;
  amenities: string[];
  visualDirection: string;
  photos: PilotPhotoPlan[];
}

const photoAngles = [
  {
    fileName: "01_bedroom_main.webp",
    title: "Main bedroom view",
    timeOfDay: "Soft morning light, around 8:00 AM",
    scene: "A wide view of the main sleeping room, showing the full bed arrangement, windows, storage and walking space.",
  },
  {
    fileName: "02_bedroom_reverse.webp",
    title: "Bedroom reverse angle",
    timeOfDay: "Late morning, around 10:30 AM",
    scene: "The same bedroom from the opposite side, keeping furniture, wall colours, windows and layout consistent.",
  },
  {
    fileName: "03_study_corner.webp",
    title: "Study and work corner",
    timeOfDay: "Calm afternoon, around 2:30 PM",
    scene: "A desk, chair, task light, shelves and practical charging area in the same accommodation.",
  },
  {
    fileName: "04_kitchen_dining.webp",
    title: "Kitchen and dining",
    timeOfDay: "Bright late afternoon, around 4:30 PM",
    scene: "A tidy shared kitchen and compact dining area with clean counters and ordinary appliances.",
  },
  {
    fileName: "05_bathroom.webp",
    title: "Bathroom and wash area",
    timeOfDay: "Neutral daylight, around 11:00 AM",
    scene: "A clean, modest bathroom photographed respectfully from the doorway, with no people or personal items.",
  },
  {
    fileName: "06_common_area.webp",
    title: "Common area and approach",
    timeOfDay: "Warm early evening, around 5:15 PM",
    scene: "A generic shared lounge, corridor or building approach. No readable house numbers, street signs or identifiable landmarks.",
  },
] as const;

const folderBySlug: Record<string, string> = {
  "greenline-student-pg": "01_greenline_student_pg",
  "lakeview-study-pg": "02_lakeview_study_pg",
  "courtyard-shared-pg": "03_courtyard_shared_pg",
  "maple-shared-flat": "04_maple_shared_flat",
  "cedar-lane-flat": "05_cedar_lane_student_flat",
  "urban-nest-apartment": "06_urban_nest_apartment",
  "northstar-residential-mess": "07_northstar_residential_mess",
  "citylight-student-mess": "08_citylight_student_mess",
  "bidhannagar-riverside-mess": "09_bidhannagar_riverside_mess",
};

const greenlineApprovedFiles = new Set([
  "01_bedroom_main.webp",
  "03_study_corner.webp",
  "04_kitchen_dining.webp",
  "05_bathroom.webp",
  "06_common_area.webp",
]);

function buildPhotoPlan(slug: string): PilotPhotoPlan[] {
  const folder = folderBySlug[slug];

  return photoAngles.map((angle) => ({
    fileName: `/pilot/listings/${folder}/${angle.fileName}`,
    title: angle.title,
    timeOfDay: angle.timeOfDay,
    scene: angle.scene,
    isAvailable:
      slug === "greenline-student-pg" &&
      greenlineApprovedFiles.has(angle.fileName),
  }));
}

function listing(
  item: Omit<PilotListing, "city" | "hostLabel" | "photos">,
): PilotListing {
  return {
    ...item,
    city: "Kolkata",
    hostLabel: "Fictional sample host — not a real account",
    photos: buildPhotoPlan(item.slug),
  };
}

/** Synthetic content for friends-first usability testing only. Never copy to public.properties. */
export const pilotListings: PilotListing[] = [
  listing({
    slug: "greenline-student-pg", title: "Greenline Student PG", category: "pg",
    locality: "New Town · Action Area I", rentInr: 7800, rentalBasis: "per_bed",
    roomLabel: "Twin-sharing room", occupancy: "2 students per room", sampleAvailability: "2 sample beds",
    mealPlan: "Breakfast and dinner shown as an optional sample plan", furnishing: "Furnished",
    description: "An illustrative, budget-conscious PG concept with a calm shared bedroom, a practical study corner and a compact common dining space.",
    amenities: ["Study desk", "Wardrobe", "Wi-Fi concept", "Shared dining", "Housekeeping concept"],
    visualDirection: "Modest bright student PG, sage-green accents, warm oak furniture, cream walls, practical twin beds and compact shared dining.",
  }),
  listing({
    slug: "lakeview-study-pg", title: "Lakeview Study PG", category: "pg",
    locality: "Salt Lake · Sector I", rentInr: 8400, rentalBasis: "per_bed",
    roomLabel: "Twin-sharing room", occupancy: "2 students per room", sampleAvailability: "1 sample bed",
    mealPlan: "Vegetarian meal option shown as a sample", furnishing: "Furnished",
    description: "A sample PG concept focused on quiet study space, simple storage and a clean shared kitchen. The locality is an area label only.",
    amenities: ["Study table", "Reading lamp", "Storage", "Common kitchen", "Water provision concept"],
    visualDirection: "Compact orderly PG interior, pale blue-grey textiles, light wood, small study desk beside a window and practical storage.",
  }),
  listing({
    slug: "courtyard-shared-pg", title: "Courtyard Shared PG", category: "pg",
    locality: "Rajarhat", rentInr: 7600, rentalBasis: "per_bed",
    roomLabel: "Triple-sharing room", occupancy: "3 students per room", sampleAvailability: "2 sample beds",
    mealPlan: "Student-arranged meals in this example", furnishing: "Semi-furnished",
    description: "A three-person sharing layout designed to help pilot users compare room density, storage and common-space expectations.",
    amenities: ["Three sleeping spaces", "Individual storage", "Shared balcony concept", "Common lounge"],
    visualDirection: "Practical three-person PG room, muted terracotta and cream, three distinct sleeping spaces and sensible walking clearance.",
  }),
  listing({
    slug: "maple-shared-flat", title: "Maple Shared Flat", category: "flat",
    locality: "Kestopur", rentInr: 6500, rentalBasis: "per_bed",
    roomLabel: "Shared bedroom in a flat", occupancy: "2 students sharing", sampleAvailability: "2 sample beds",
    mealPlan: "Self-cooking; shared kitchen concept", furnishing: "Semi-furnished",
    description: "An illustrative shared-flat layout with an independent kitchen, a small dining corner and space for everyday student routines.",
    amenities: ["Shared kitchen", "Dining table", "Wardrobe", "Ceiling fans", "Utility balcony concept"],
    visualDirection: "Lived-in but tidy two-bedroom student flat, warm off-white walls, honey-coloured wood, muted olive textiles and compact kitchen.",
  }),
  listing({
    slug: "cedar-lane-flat", title: "Cedar Lane Student Flat", category: "flat",
    locality: "Baguiati", rentInr: 7200, rentalBasis: "per_bed",
    roomLabel: "Twin-sharing bedroom", occupancy: "2 students sharing", sampleAvailability: "1 sample bed",
    mealPlan: "Self-cooking; kitchen included in the concept", furnishing: "Furnished",
    description: "A brighter shared-flat concept with practical furnishings, a dedicated desk and a compact kitchen.",
    amenities: ["Dedicated desk", "Refrigerator concept", "Kitchen shelves", "Laundry corner", "Wardrobe"],
    visualDirection: "Modest airy flat, warm white walls, soft blue accents, pale timber furniture and a sunlit study desk.",
  }),
  listing({
    slug: "urban-nest-apartment", title: "Urban Nest Apartment", category: "flat",
    locality: "New Town · Action Area II", rentInr: 11800, rentalBasis: "per_room",
    roomLabel: "Private room in a shared flat", occupancy: "2 residents in the shared flat", sampleAvailability: "1 sample room",
    mealPlan: "Self-cooking; shared kitchen concept", furnishing: "Furnished",
    description: "A slightly more contemporary sample flat to test how users compare a private room with shared common spaces.",
    amenities: ["Private bedroom", "Shared lounge", "Kitchen", "Work desk", "Lift concept"],
    visualDirection: "Contemporary attainable shared apartment, charcoal details, warm wood, cream upholstery and indoor plants; not luxury-hotel styling.",
  }),
  listing({
    slug: "northstar-residential-mess", title: "Northstar Residential Mess", category: "residential_mess",
    locality: "Salt Lake · Sector III", rentInr: 9000, rentalBasis: "per_bed",
    roomLabel: "Twin-sharing room", occupancy: "2 residents per room", sampleAvailability: "2 sample beds",
    mealPlan: "Three-meal service shown as a fictional example", furnishing: "Furnished",
    description: "A residential-mess concept with shared dining, simple rooms and a homely common area. Meal services and availability are fictional test fields.",
    amenities: ["Shared dining room", "Meal-service concept", "Study table", "Common lounge", "Housekeeping concept"],
    visualDirection: "Clean homely residential mess, warm cream walls, muted green details, sturdy furniture and simple dining room.",
  }),
  listing({
    slug: "citylight-student-mess", title: "Citylight Student Mess", category: "residential_mess",
    locality: "New Town · Action Area II", rentInr: 8200, rentalBasis: "per_bed",
    roomLabel: "Triple-sharing room", occupancy: "3 residents per room", sampleAvailability: "1 sample bed",
    mealPlan: "Breakfast and dinner shown as a fictional example", furnishing: "Semi-furnished",
    description: "A simple, economical mess-style accommodation concept with shared sleeping, dining and wash spaces.",
    amenities: ["Shared dining", "Common refrigerator concept", "Storage", "Fans", "Water provision concept"],
    visualDirection: "No-frills student residential mess, cool neutral walls, blue-grey bedding, practical metal storage and straightforward dining area.",
  }),
  listing({
    slug: "bidhannagar-riverside-mess", title: "Bidhannagar Riverside Mess", category: "residential_mess",
    locality: "Bidhannagar", rentInr: 8800, rentalBasis: "per_bed",
    roomLabel: "Twin-sharing room", occupancy: "2 residents per room", sampleAvailability: "1 sample bed",
    mealPlan: "Vegetarian meal option shown as a fictional example", furnishing: "Furnished",
    description: "A calm residential-mess concept with restrained furnishings, a shared dining space and a small study corner.",
    amenities: ["Study corner", "Shared dining", "Wardrobe", "Common lounge", "Meal-service concept"],
    visualDirection: "Peaceful modest residential mess, natural bamboo textures, warm white walls, muted moss-green fabrics and simple furnishings.",
  }),
];

export function getPilotListing(slug: string) {
  return pilotListings.find((item) => item.slug === slug);
}
