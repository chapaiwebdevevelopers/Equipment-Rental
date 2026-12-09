import type { EQUIPMENT_CATEGORIES, EQUIPMENT_CONDITIONS } from "@/const/features";
import type {
  ALLMETHODS,
  EQUIPMENT_STATUSES,
  GETMETHOD,
  RENTAL_TYPES,
} from "@/const/required";

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];

export type EquipmentCondition = (typeof EQUIPMENT_CONDITIONS)[number];

export type RentalType = (typeof RENTAL_TYPES)[number];

export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export type ALLOWEDMETHODS = (typeof ALLMETHODS)[number];
export type GETMETHOD = (typeof GETMETHOD)[number];

export type RentalStatus =
  | "pending"
  | "approved"
  | "active"
  | "completed"
  | "cancelled";

export interface EquipmentItem {
  id: string;
  _id?: string;
  name: string;
  description: string;
  category: EquipmentCategory;
  rentalPrice: number;
  rentalType: RentalType;
  location: string;
  availableQuantity: number;
  condition: EquipmentCondition;
  brand: string;
  model: string;
  imageUrl: string;
  termsAndConditions: string;
  status: EquipmentStatus;
  ownerId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateEquipmentPayload {
  ownerId: string;
  name: string;
  description: string;
  category: EquipmentCategory;
  rentalPrice: number;
  rentalType: RentalType;
  location: string;
  availableQuantity: number;
  condition: EquipmentCondition;
  brand: string;
  model: string;
  imageUrl: string;
  termsAndConditions: string;
  status: EquipmentStatus;
}

export interface RentalBooking {
  id: string;
  equipmentId: string;
  customerId: string;
  ownerId: string;
  startDate: string;
  endDate: string;
  totalPrice: number;
  status: RentalStatus;
  createdAt: string;
}
