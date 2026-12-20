import type { RentalStatus, RentalType } from "@/type/equipment"

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED"

export interface CheckoutEquipment {
  id: string
  name: string
  description: string
  category: string
  brand: string
  model: string
  location: string
  condition: string
  imageUrl: string
  rentalPrice: number
  rentalType: string
  ownerId: string
}

export interface CheckoutOrder {
  id: string
  equipmentId: string
  equipmentName: string
  customerId: string
  ownerId: string
  rentalType: RentalType
  startDate: string
  endDate: string
  units: number
  quantity: number
  unitPrice: number
  totalPrice: number
  contactNumber?: string
  deliveryAddress?: string
  additionalNotes?: string
  status: RentalStatus
  paymentStatus: PaymentStatus
  createdAt: string
  paidAt?: string
  equipment: CheckoutEquipment | null
}
