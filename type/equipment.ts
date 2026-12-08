import type { EQUIPMENT_CATEGORIES } from "@/const/features";
import type { RENTAL_TYPES } from "@/const/required";

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];

export type RentalType = (typeof RENTAL_TYPES)[number];

export type EquipmentStatus = "available" | "rented" | "maintenance";

export type RentalStatus =
  | "pending"
  | "approved"
  | "active"
  | "completed"
  | "cancelled";

export interface EquipmentItem {
  id: string;
  name: string;
  description: string;
  category: EquipmentCategory;
  rentalPrice: number;
  rentalType: RentalType;
  location: string;
  availableQuantity: number;
  imageUrl: string;
  termsAndConditions: string;
  status: EquipmentStatus;
  ownerId: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateEquipmentPayload {
  name: string;
  description: string;
  category: EquipmentCategory;
  rentalPrice: number;
  rentalType: RentalType;
  location: string;
  availableQuantity: number;
  imageUrl: string;
  termsAndConditions: string;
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
