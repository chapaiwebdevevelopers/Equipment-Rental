export type EquipmentStatus = "available" | "rented" | "maintenance";

export type RentalStatus =
  | "pending"
  | "approved"
  | "active"
  | "completed"
  | "cancelled";

export interface EquipmentItem {
  id: string;
  title: string;
  category: string;
  description: string;
  dailyRate: number;
  location: string;
  imageUrl: string;
  status: EquipmentStatus;
  ownerId: string;
  createdAt: string;
  updatedAt?: string;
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
