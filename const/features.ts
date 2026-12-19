export const EQUIPMENT_CATEGORIES = [
  "Heavy Machinery",
  "Power Tools",
  "Camera & Studio",
  "Generators & Power",
  "Audio & Lighting",
  "Lifting & Scaffolding",
  "Landscaping & Garden",
  "Surveying & Testing",
  "Event & Staging",
] as const;

export const EQUIPMENT_CONDITIONS = [
  "New",
  "Like New",
  "Good",
  "Fair",
] as const;

export const RENTAL_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "READY_FOR_PICKUP",
  "DELIVERED",
  "ACTIVE",
  "RETURN_REQUESTED",
  "RETURNED",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
  "OVERDUE",
  "DISPUTED",
] as const;

export type RentalStatus = (typeof RENTAL_STATUSES)[number];
