import type { EQUIPMENT_CATEGORIES } from "@/const/features";
import type { ALLMETHODS, GETMETHOD, RENTAL_TYPES } from "@/const/required";

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];

export type RentalType = (typeof RENTAL_TYPES)[number];

export type EquipmentStatus = "available" | "rented" | "maintenance";
export type ALLOWEDMETHODS = (typeof ALLMETHODS)[number];
export type  GETMETHOD = (typeof GETMETHOD)[number];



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
  ownerId:string;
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
