import type {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_CONDITIONS,
  RentalStatus,
} from "@/const/features"
import type {
  ALLMETHODS,
  EQUIPMENT_STATUSES,
  GETMETHOD,
  RENTAL_TYPES,
} from "@/const/required"

export type { RentalStatus } from "@/const/features"

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number]

export type EquipmentCondition = (typeof EQUIPMENT_CONDITIONS)[number]

export type RentalType = (typeof RENTAL_TYPES)[number]

export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number]

export type ALLOWEDMETHODS = (typeof ALLMETHODS)[number]
export type GETMETHOD = (typeof GETMETHOD)[number]

export type PublicEquipmentSort = "recent" | "price-asc" | "price-desc"

export type PublicAvailabilityFilter = "Available" | "Rented" | "Maintenance"

export interface EquipmentItem {
  id: string
  _id?: string
  name: string
  description: string
  category: EquipmentCategory
  rentalPrice: number
  rentalType: RentalType
  location: string
  availableQuantity: number
  condition: EquipmentCondition
  brand: string
  model: string
  imageUrl: string
  termsAndConditions: string
  status: EquipmentStatus
  ownerId: string
  createdAt: string
  updatedAt?: string
}

export interface CreateEquipmentPayload {
  ownerId: string
  name: string
  description: string
  category: EquipmentCategory
  rentalPrice: number
  rentalType: RentalType
  location: string
  availableQuantity: number
  condition: EquipmentCondition
  brand: string
  model: string
  imageUrl: string
  termsAndConditions: string
  status: EquipmentStatus
}

export interface RentalBooking {
  id: string
  equipmentId: string
  customerId: string
  ownerId: string
  startDate: string
  endDate: string
  totalPrice: number
  status: RentalStatus
  createdAt: string
}

export interface FavoriteRecord {
  id?: string
  _id?: string
  userId: string
  equipmentId: string
  createdAt: string
  equipment?: EquipmentItem | null
}

export interface FavoriteItem {
  id: string
  userId: string
  equipmentId: string
  createdAt: string
  equipment: EquipmentItem
}

export interface CreateBookingPayload {
  equipmentId: string
  customerId: string
  ownerId: string
  rentalType: RentalType
  startDate: string
  endDate: string
  units: number
  totalPrice: number
}

export interface BookingRecord {
  id: string
  equipmentId: string
  equipmentName?: string
  customerId: string
  ownerId: string
  rentalType: RentalType
  startDate: string
  endDate: string
  units: number
  unitPrice?: number
  totalPrice: number
  status: RentalStatus
  createdAt: string
}

export interface CreateBookingResponse {
  acknowledged?: boolean
  insertedId?: string
  booking?: BookingRecord
}
export type BookingItem = {
  id: string
  equipmentId: string
  equipmentName: string
  customerId: string
  ownerId: string
  rentalType: string
  startDate: string
  endDate: string
  units: number
  unitPrice: number
  totalPrice: number
  status: RentalStatus
  createdAt: string
}
export type RawUser = {
  id?: string
  _id?: string
  name?: string
  email?: string
  image?: string | null
  role?: string
  status?: string
  emailVerified?: boolean
  banned?: boolean
  createdAt?: string | Date
}
export type UpdateUserStatusPayload = {
  userId: string;
  nextStatus: string;
};
export type UpdateUserRoles = {
  userId: string;
  nextStatus: string;
};
export type updateEquipmentType = {
  equipmentId:string,
  nextStatus:EquipmentStatus,
}