import { ObjectId } from "mongodb"

import { RENTAL_STATUSES } from "@/const/features"
import { db } from "@/lib/db"
import type {
  CheckoutEquipment,
  CheckoutOrder,
  PaymentStatus,
  RentalStatus,
  RentalType,
} from "@/type"

const BOOKINGS_COLLECTION = "bookings"
const EQUIPMENTS_COLLECTION = "equipments"

type BookingDocument = {
  _id: ObjectId
  equipmentId?: ObjectId | string
  equipmentName?: string
  customerId?: string
  ownerId?: string
  rentalType?: string
  startDate?: string
  endDate?: string
  units?: number
  quantity?: number
  unitPrice?: number
  totalPrice?: number
  contactNumber?: string
  deliveryAddress?: string
  additionalNotes?: string
  status?: string
  paymentStatus?: string
  stripeSessionId?: string
  paymentIntentId?: string
  paidAt?: string
  createdAt?: string
  updatedAt?: string
}

type EquipmentDocument = {
  _id: ObjectId
  name?: string
  description?: string
  category?: string
  brand?: string
  model?: string
  location?: string
  condition?: string
  imageUrl?: string
  rentalPrice?: number | string
  rentalType?: string
  ownerId?: string
}

function normalizeRentalStatus(value: unknown): RentalStatus {
  const status = String(value ?? "PENDING").trim().toUpperCase()

  if (status === "APPROVED") return "CONFIRMED"

  return RENTAL_STATUSES.includes(status as RentalStatus)
    ? (status as RentalStatus)
    : "PENDING"
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  const status = String(value ?? "").trim().toUpperCase()

  if (status === "PAID" || status === "FAILED" || status === "CANCELLED") {
    return status
  }

  return "PENDING"
}

function normalizeEquipment(
  equipment: EquipmentDocument | null
): CheckoutEquipment | null {
  if (!equipment) return null

  return {
    id: String(equipment._id),
    name: equipment.name || "Untitled equipment",
    description: equipment.description || "",
    category: equipment.category || "",
    brand: equipment.brand || "",
    model: equipment.model || "",
    location: equipment.location || "",
    condition: equipment.condition || "",
    imageUrl: equipment.imageUrl || "",
    rentalPrice: Number(equipment.rentalPrice ?? 0),
    rentalType: equipment.rentalType || "",
    ownerId: equipment.ownerId || "",
  }
}

export function isValidBookingId(value: string): boolean {
  return ObjectId.isValid(value)
}

async function buildCheckoutOrder(
  booking: BookingDocument
): Promise<CheckoutOrder> {
  const rawEquipmentId = booking.equipmentId
  const equipmentId =
    rawEquipmentId instanceof ObjectId
      ? rawEquipmentId.toHexString()
      : String(rawEquipmentId ?? "")

  let equipmentDocument: EquipmentDocument | null = null
  if (equipmentId && ObjectId.isValid(equipmentId)) {
    equipmentDocument = await db
      .collection<EquipmentDocument>(EQUIPMENTS_COLLECTION)
      .findOne({ _id: new ObjectId(equipmentId) })
  }

  const equipment = normalizeEquipment(equipmentDocument)
  const units = Number(booking.units ?? 0)
  const totalPrice = Number(booking.totalPrice ?? 0)
  const unitPrice = Number(
    booking.unitPrice ?? (units > 0 ? totalPrice / units : 0)
  )
  const rentalType = (booking.rentalType ||
    equipment?.rentalType ||
    "Daily") as RentalType

  return {
    id: String(booking._id),
    equipmentId,
    equipmentName:
      booking.equipmentName || equipment?.name || "Untitled equipment",
    customerId: String(booking.customerId ?? ""),
    ownerId: String(booking.ownerId ?? equipment?.ownerId ?? ""),
    rentalType,
    startDate: String(booking.startDate ?? ""),
    endDate: String(booking.endDate ?? ""),
    units: Number.isFinite(units) ? units : 0,
    quantity: Number(booking.quantity ?? 1),
    unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
    totalPrice: Number.isFinite(totalPrice) ? totalPrice : 0,
    contactNumber: booking.contactNumber,
    deliveryAddress: booking.deliveryAddress,
    additionalNotes: booking.additionalNotes,
    status: normalizeRentalStatus(booking.status),
    paymentStatus: normalizePaymentStatus(booking.paymentStatus),
    createdAt: String(booking.createdAt ?? ""),
    paidAt: booking.paidAt,
    equipment,
  }
}

export async function getCheckoutOrder(
  bookingId: string
): Promise<CheckoutOrder | null> {
  const id = bookingId.trim()
  if (!ObjectId.isValid(id)) return null

  const booking = await db
    .collection<BookingDocument>(BOOKINGS_COLLECTION)
    .findOne({ _id: new ObjectId(id) })

  if (!booking) return null

  return buildCheckoutOrder(booking)
}

export async function getCustomerBookings(
  customerId: string
): Promise<CheckoutOrder[]> {
  const customer = customerId.trim()
  if (!customer) return []

  const bookings = await db
    .collection<BookingDocument>(BOOKINGS_COLLECTION)
    .find({ customerId: customer })
    .sort({ createdAt: -1, _id: -1 })
    .toArray()

  return Promise.all(bookings.map((booking) => buildCheckoutOrder(booking)))
}

export async function getLatestBookingForEquipment(
  customerId: string,
  equipmentId: string
): Promise<CheckoutOrder | null> {
  const customer = customerId.trim()
  const equipment = equipmentId.trim()

  if (!customer || !ObjectId.isValid(equipment)) return null

  const booking = await db
    .collection<BookingDocument>(BOOKINGS_COLLECTION)
    .findOne(
      {
        customerId: customer,
        equipmentId: { $in: [new ObjectId(equipment), equipment] },
      },
      { sort: { createdAt: -1, _id: -1 } }
    )

  if (!booking) return null

  return buildCheckoutOrder(booking)
}

export async function attachStripeSession(
  bookingId: string,
  stripeSessionId: string
): Promise<void> {
  if (!ObjectId.isValid(bookingId)) return

  await db.collection<BookingDocument>(BOOKINGS_COLLECTION).updateOne(
    { _id: new ObjectId(bookingId) },
    {
      $set: {
        stripeSessionId,
        paymentStatus: "PENDING",
        updatedAt: new Date().toISOString(),
      },
    }
  )
}

export async function markOrderPaid(
  bookingId: string,
  stripeSessionId: string,
  paymentIntentId?: string
): Promise<boolean> {
  if (!ObjectId.isValid(bookingId)) return false

  const now = new Date().toISOString()
  const bookingObjectId = new ObjectId(bookingId)
  const result = await db
    .collection<BookingDocument>(BOOKINGS_COLLECTION)
    .updateOne(
      { _id: bookingObjectId },
      {
        $set: {
          paymentStatus: "PAID",
          stripeSessionId,
          ...(paymentIntentId ? { paymentIntentId } : {}),
          paidAt: now,
          updatedAt: now,
        },
      }
    )

  if (result.matchedCount === 0) return false

  const booking = await db
    .collection<BookingDocument>(BOOKINGS_COLLECTION)
    .findOne({ _id: bookingObjectId })

  if (booking) {
    const equipmentId =
      booking.equipmentId instanceof ObjectId
        ? booking.equipmentId.toHexString()
        : String(booking.equipmentId ?? "")

    // Record the Stripe transaction in the payments collection (idempotent by session id).
    await db.collection("payments").updateOne(
      { stripeSessionId },
      {
        $setOnInsert: {
          bookingId: booking._id,
          bookingIdString: String(booking._id),
          equipmentId,
          equipmentName: booking.equipmentName || "",
          customerId: String(booking.customerId ?? ""),
          ownerId: String(booking.ownerId ?? ""),
          quantity: Number(booking.quantity ?? 1),
          units: Number(booking.units ?? 0),
          amount: Number(booking.totalPrice ?? 0),
          currency: "usd",
          stripeSessionId,
          paymentIntentId: paymentIntentId || "",
          status: "PAID",
          paidAt: now,
          createdAt: now,
        },
      },
      { upsert: true }
    )
  }

  return true
}
