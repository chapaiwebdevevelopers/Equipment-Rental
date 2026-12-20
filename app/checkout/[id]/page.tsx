import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { notFound } from "next/navigation"
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ReceiptText,
  ShieldCheck,
  User,
  Wrench,
} from "lucide-react"

import { StripePaymentButton } from "@/components/checkout/stripe-payment-button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { buttonVariants } from "@/components/ui/button"
import { getMethodApi } from "@/lib/api/equipment"
import { auth } from "@/lib/auth"
import { isValidHttpUrl } from "@/lib/auth/validation"
import {
  getCheckoutOrder,
  getLatestBookingForEquipment,
  isValidBookingId,
} from "@/lib/checkout"
import { cn } from "@/lib/utils"
import type { CheckoutOrder, EquipmentItem } from "@/type"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Checkout Confirmation | Equipment Rental",
  description: "Review your order summary and complete payment securely.",
}

interface CheckoutConfirmationPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{
    bookingId?: string | string[]
    cancelled?: string | string[]
  }>
}

interface CheckoutUser {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  role?: string | null
  phone?: string | null
  address?: string | null
  createdAt?: Date | string | null
}

function firstValue(value?: string | string[]): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? ""
  return value?.trim() ?? ""
}

function formatCurrency(value: number): string {
  return `$${value.toFixed(2)}`
}

function formatPeriodDate(value: string): string {
  if (!value) return "—"

  const monthMatch = /^(\d{4})-(\d{2})$/.exec(value)
  if (monthMatch) {
    const date = new Date(Number(monthMatch[1]), Number(monthMatch[2]) - 1, 1)
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
  }

  const dayMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (dayMatch) {
    const date = new Date(
      Number(dayMatch[1]),
      Number(dayMatch[2]) - 1,
      Number(dayMatch[3])
    )
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatUnits(units: number, rentalType: string): string {
  if (rentalType === "Monthly") {
    return `${units} ${units === 1 ? "month" : "months"}`
  }
  if (rentalType === "Weekly") {
    return `${units} ${units === 1 ? "week" : "weeks"}`
  }
  return `${units} ${units === 1 ? "day" : "days"}`
}

function getInitials(value: string): string {
  const parts = value.trim().split(/\s+/).filter(Boolean)

  if (parts.length === 0) return "CU"

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

async function getEquipment(id: string): Promise<EquipmentItem> {
  const equipment = await getMethodApi<EquipmentItem>(
    `equipments/${encodeURIComponent(id)}`,
    "GET"
  )

  return {
    ...equipment,
    id: equipment.id || equipment._id || id,
  }
}

function CustomerInformationCard({
  user,
  equipmentId,
  bookingId,
}: {
  user: CheckoutUser | null
  equipmentId: string
  bookingId: string
}) {
  const callbackUrl = bookingId
    ? `/checkout/${encodeURIComponent(
        equipmentId
      )}?bookingId=${encodeURIComponent(bookingId)}`
    : `/checkout/${encodeURIComponent(equipmentId)}`

  if (!user) {
    return (
      <section className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
        <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
            <User className="size-4" aria-hidden="true" />
          </span>
          <h2 className="text-base font-semibold text-[#000000] dark:text-white">
            Customer Information
          </h2>
        </div>

        <p className="text-sm text-[#979797]">
          Sign in as a customer to view your details and complete payment.
        </p>

        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 w-full rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
          )}
        >
          Sign in to Continue
        </Link>
      </section>
    )
  }

  const displayName = user.name?.trim() || "Customer"
  const userImage = user.image?.trim() || ""
  const hasUserImage = Boolean(userImage && isValidHttpUrl(userImage))

  return (
    <section className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
      <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
          <User className="size-4" aria-hidden="true" />
        </span>
        <h2 className="text-base font-semibold text-[#000000] dark:text-white">
          Customer Information
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <Avatar className="size-14 shrink-0 ring-2 ring-[#b7555a]/15">
          {hasUserImage && (
            <AvatarImage
              src={userImage}
              alt={displayName}
              className="rounded-full"
            />
          )}
          <AvatarFallback className="rounded-full bg-[#b7555a] text-base font-semibold text-white">
            {getInitials(displayName)}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <p className="truncate text-base font-bold text-[#000000] dark:text-white">
            {displayName}
          </p>
          <p className="truncate text-sm text-[#979797]">
            {user.email || "No email available"}
          </p>
        </div>
      </div>

      <dl className="space-y-3 text-sm">
        <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
          <Mail
            className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
              Email
            </dt>
            <dd className="mt-0.5 font-medium break-words text-[#000000] dark:text-white">
              {user.email || "Not provided"}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
          <Phone
            className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
              Phone
            </dt>
            <dd className="mt-0.5 font-medium break-words text-[#000000] dark:text-white">
              {user.phone?.trim() || "Not provided"}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
          <MapPin
            className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
              Location
            </dt>
            <dd className="mt-0.5 font-medium break-words text-[#000000] dark:text-white">
              {user.address?.trim() || "Not provided"}
            </dd>
          </div>
        </div>
      </dl>
    </section>
  )
}

function OrderSummaryCard({
  order,
  isCustomer,
  equipmentImageUrl,
}: {
  order: CheckoutOrder
  isCustomer: boolean
  equipmentImageUrl: string
}) {
  const isPaid = order.paymentStatus === "PAID"
  const validImage = Boolean(
    equipmentImageUrl && isValidHttpUrl(equipmentImageUrl)
  )

  return (
    <section className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
      <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
          <ReceiptText className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-[#000000] dark:text-white">
            Order Summary
          </h2>
          <p className="text-xs text-[#979797]">
            Booking #{order.id.slice(-8)}
          </p>
        </div>
      </div>

      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#d9d9d9]/80 bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
        {validImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={equipmentImageUrl}
            alt={order.equipmentName}
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-2 text-[#979797]">
            <Wrench className="size-8" aria-hidden="true" />
            <span className="text-xs">No image available</span>
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="text-3xl font-bold text-[#b7555a]">
          {formatCurrency(order.totalPrice)}
        </span>
        <span className="text-sm font-medium text-[#979797]">
          {isPaid ? "total paid" : "total due"}
        </span>
      </div>

      <div className="space-y-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-4 text-sm dark:border-white/10 dark:bg-[#0d0d0d]">
        <div className="flex items-start justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[#979797]">
            <Wrench className="size-3.5" aria-hidden="true" />
            Equipment
          </span>
          <span className="max-w-[60%] text-right font-medium text-[#000000] dark:text-white">
            {order.equipmentName}
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <span className="flex items-center gap-1.5 text-[#979797]">
            <CalendarDays className="size-3.5" aria-hidden="true" />
            Rental period
          </span>
          <span className="text-right font-medium text-[#000000] dark:text-white">
            {formatPeriodDate(order.startDate)} –{" "}
            {formatPeriodDate(order.endDate)}
          </span>
        </div>

        <div className="flex items-start justify-between gap-3">
          <span className="text-[#979797]">Duration</span>
          <span className="font-medium text-[#000000] dark:text-white">
            {formatUnits(order.units, order.rentalType)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#d9d9d9]/70 pt-3 dark:border-white/10">
          <span className="text-sm font-semibold text-[#000000] dark:text-white">
            Total
          </span>
          <span className="text-xl font-bold text-[#b7555a]">
            {formatCurrency(order.totalPrice)}
          </span>
        </div>
      </div>

      {isPaid ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>Payment completed. Your booking is now awaiting owner review.</span>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#ffb700]/45 bg-[#ffb700]/15 px-4 py-3 text-sm text-[#000000] dark:text-[#ffb700]">
          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Your booking is awaiting payment. Pay now to confirm your rental
            request.
          </span>
        </div>
      )}

      {!isPaid && isCustomer && (
        <StripePaymentButton bookingId={order.id} amount={order.totalPrice} />
      )}

      {!isPaid && !isCustomer && (
        <p className="flex items-start gap-2 rounded-2xl border border-dashed border-[#d9d9d9] px-4 py-3 text-xs text-[#979797] dark:border-white/15">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          Only customer accounts can complete payment for a rental booking.
        </p>
      )}

      <p className="flex items-center gap-1.5 text-[11px] text-[#979797]">
        <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
        Secure payment powered by Stripe.
      </p>
    </section>
  )
}

function PaymentUnavailableCard({
  hasUser,
  equipmentId,
  bookingId,
  message,
  showBookLink,
}: {
  hasUser: boolean
  equipmentId: string
  bookingId: string
  message: string
  showBookLink: boolean
}) {
  const callbackUrl = bookingId
    ? `/checkout/${encodeURIComponent(
        equipmentId
      )}?bookingId=${encodeURIComponent(bookingId)}`
    : `/checkout/${encodeURIComponent(equipmentId)}`

  return (
    <section className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
      <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
          <CreditCard className="size-4" aria-hidden="true" />
        </span>
        <h2 className="text-base font-semibold text-[#000000] dark:text-white">
          Order Summary
        </h2>
      </div>

      <p className="flex items-start gap-2.5 rounded-2xl border border-dashed border-[#d9d9d9] px-4 py-3 text-sm text-[#979797] dark:border-white/15">
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </p>

      {!hasUser && (
        <Link
          href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "h-10 w-full rounded-full border-[#d9d9d9] px-5 text-sm font-semibold text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
          )}
        >
          Sign in to Continue
        </Link>
      )}

      {hasUser && showBookLink && (
        <Link
          href={`/equipments/${encodeURIComponent(equipmentId)}`}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 w-full rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
          )}
        >
          Book This Equipment
        </Link>
      )}
    </section>
  )
}

export default async function CheckoutConfirmationPage({
  params,
  searchParams,
}: CheckoutConfirmationPageProps) {
  const [{ id }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ])

  let equipment: EquipmentItem
  try {
    equipment = await getEquipment(id)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load equipment."

    if (/not found|invalid equipment id/i.test(message)) {
      notFound()
    }

    return (
      <div className="relative py-10 md:py-12">
        <div className="mx-auto max-w-2xl space-y-4">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>Unable to load checkout details: {message}</span>
          </div>

          <Link
            href="/equipments"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
            )}
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Back to All Equipment
          </Link>
        </div>
      </div>
    )
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const user = (session?.user ?? null) as CheckoutUser | null

  const requestedBookingId = firstValue(resolvedSearchParams.bookingId)
  const cancelled = firstValue(resolvedSearchParams.cancelled) === "1"
  const isCustomer = !user || (user.role?.trim() || "customer") === "customer"

  let order: CheckoutOrder | null = null
  let orderError: string | null = null

  if (user) {
    try {
      if (requestedBookingId) {
        if (!isValidBookingId(requestedBookingId)) {
          orderError = "The booking reference in this link is invalid."
        } else {
          const requestedOrder = await getCheckoutOrder(requestedBookingId)

          if (!requestedOrder) {
            orderError =
              "We could not find the booking linked to this checkout."
          } else if (
            requestedOrder.customerId &&
            requestedOrder.customerId !== user.id
          ) {
            orderError = "This booking belongs to a different account."
          } else if (requestedOrder.equipmentId !== equipment.id) {
            orderError =
              "The booking does not match the equipment on this page."
          } else {
            order = requestedOrder
          }
        }
      } else {
        order = await getLatestBookingForEquipment(user.id, equipment.id)
      }
    } catch (error) {
      console.error("Failed to load checkout booking:", error)
      orderError = "Unable to load your booking details right now."
    }
  }

  return (
    <div className="relative py-10 md:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-4xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-50 dark:opacity-25"
      />

      <div className="relative z-10 mx-auto max-w-5xl space-y-6">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Secure Checkout
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
            Checkout Confirmation
          </h1>
        </div>

        {cancelled && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-[#ffb700]/45 bg-[#ffb700]/15 px-4 py-3 text-sm text-[#000000] dark:text-[#ffb700]"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              Payment was cancelled. Your booking is still pending — you can
              try again whenever you are ready.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <CustomerInformationCard
              user={user}
              equipmentId={equipment.id}
              bookingId={requestedBookingId}
            />
          </div>

          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-6">
            {order ? (
              <OrderSummaryCard
                order={order}
                isCustomer={isCustomer}
                equipmentImageUrl={order.equipment?.imageUrl || equipment.imageUrl}
              />
            ) : orderError ? (
              <PaymentUnavailableCard
                hasUser={Boolean(user)}
                equipmentId={equipment.id}
                bookingId={requestedBookingId}
                message={orderError}
                showBookLink
              />
            ) : user ? (
              <PaymentUnavailableCard
                hasUser
                equipmentId={equipment.id}
                bookingId={requestedBookingId}
                message="No booking was found for this equipment yet. Choose your rental period to create a booking, then return here to pay."
                showBookLink
              />
            ) : (
              <PaymentUnavailableCard
                hasUser={false}
                equipmentId={equipment.id}
                bookingId={requestedBookingId}
                message="Sign in as a customer to load your booking and continue with payment."
                showBookLink={false}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
