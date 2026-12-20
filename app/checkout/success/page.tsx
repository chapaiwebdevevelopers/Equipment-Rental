import type { Metadata } from "next"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Home,
  ReceiptText,
  ShieldCheck,
  Wrench,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  getCheckoutOrder,
  isValidBookingId,
  markOrderPaid,
} from "@/lib/checkout"
import { getStripe } from "@/lib/stripe"
import { cn } from "@/lib/utils"
import type { CheckoutOrder, RentalStatus } from "@/type"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Payment Successful | Equipment Rental",
  description: "Your equipment rental payment has been completed securely.",
}

interface CheckoutSuccessPageProps {
  searchParams: Promise<{
    session_id?: string | string[]
    bookingId?: string | string[]
  }>
}

type PaymentState = "paid" | "processing" | "error"

function firstValue(value?: string | string[]): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? ""
  return value?.trim() ?? ""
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

function formatCurrency(value: number): string {
  return `$${value.toFixed(2)}`
}

function formatStatusLabel(status: RentalStatus): string {
  return status
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ")
}

export default async function CheckoutSuccessPage({
  searchParams,
}: CheckoutSuccessPageProps) {
  const params = await searchParams
  const sessionId = firstValue(params.session_id)
  const requestedBookingId = firstValue(params.bookingId)

  let paymentState: PaymentState = "error"
  let errorMessage = ""
  let order: CheckoutOrder | null = null
  let resolvedBookingId = requestedBookingId

  if (!sessionId) {
    errorMessage =
      "The Stripe checkout session reference is missing, so we could not verify your payment."
  } else {
    try {
      const stripe = getStripe()
      const checkoutSession = await stripe.checkout.sessions.retrieve(
        sessionId,
        { expand: ["payment_intent"] }
      )

      const metadataBookingId =
        checkoutSession.metadata?.bookingId ||
        checkoutSession.client_reference_id ||
        ""

      if (
        requestedBookingId &&
        metadataBookingId &&
        requestedBookingId !== metadataBookingId
      ) {
        errorMessage =
          "This payment session does not match the booking in your order."
      } else {
        resolvedBookingId = requestedBookingId || metadataBookingId

        if (
          checkoutSession.payment_status === "paid" ||
          checkoutSession.payment_status === "no_payment_required"
        ) {
          paymentState = "paid"

          if (resolvedBookingId && isValidBookingId(resolvedBookingId)) {
            const paymentIntent = checkoutSession.payment_intent
            const paymentIntentId =
              typeof paymentIntent === "string"
                ? paymentIntent
                : (paymentIntent?.id ?? "")

            await markOrderPaid(
              resolvedBookingId,
              checkoutSession.id,
              paymentIntentId
            )
          }

          if (resolvedBookingId) {
            order = await getCheckoutOrder(resolvedBookingId)
          }
        } else {
          paymentState = "processing"

          if (resolvedBookingId) {
            order = await getCheckoutOrder(resolvedBookingId)
          }
        }
      }
    } catch (error) {
      console.error("Failed to verify Stripe checkout session:", error)
      errorMessage =
        "We could not verify your payment with Stripe. If you were charged, please keep your receipt and contact support."
    }
  }

  const stateStyles =
    paymentState === "paid"
      ? {
          icon: CheckCircle2,
          iconWrap:
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
          title: "Payment successful",
          description:
            "Thank you! Your payment has been received securely through Stripe.",
        }
      : paymentState === "processing"
        ? {
            icon: Clock,
            iconWrap: "bg-[#ffb700]/20 text-[#b7555a] dark:text-[#ffb700]",
            title: "Payment is processing",
            description:
              "Stripe has not finished confirming this payment yet. Your order will update once the payment completes.",
          }
        : {
            icon: AlertCircle,
            iconWrap: "bg-[#b7555a]/10 text-[#b7555a]",
            title: "Payment could not be verified",
            description:
              errorMessage || "Unable to verify this payment session.",
          }

  const StateIcon = stateStyles.icon

  return (
    <div className="relative py-10 md:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-4xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-50 dark:opacity-25"
      />

      <div className="relative z-10 mx-auto max-w-3xl space-y-6">
        <div className="rounded-3xl border border-[#d9d9d9] bg-white p-6 text-center shadow-xs sm:p-8 dark:border-white/15 dark:bg-[#1e1e1e]">
          <span
            className={cn(
              "mx-auto flex size-16 items-center justify-center rounded-2xl",
              stateStyles.iconWrap
            )}
          >
            <StateIcon className="size-8" aria-hidden="true" />
          </span>

          <div className="mt-5 space-y-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              {paymentState === "paid"
                ? "Checkout Complete"
                : paymentState === "processing"
                  ? "Payment Processing"
                  : "Payment Verification"}
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
              {stateStyles.title}
            </h1>
            <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#979797]">
              {stateStyles.description}
            </p>
          </div>

          {paymentState === "paid" && resolvedBookingId && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Verified with Stripe · Order #{resolvedBookingId.slice(-8)}
            </p>
          )}

          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-10 rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
              )}
            >
              <Home className="size-4" aria-hidden="true" />
              Go to Dashboard
            </Link>
            <Link
              href="/equipments"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 rounded-full border-[#d9d9d9] px-5 text-sm font-semibold text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
              )}
            >
              Browse Equipment
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {order && (
          <div className="rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="flex items-start justify-between gap-3 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <div className="flex items-center gap-2">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                  <ReceiptText className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                    Order Details
                  </h2>
                  <p className="text-xs text-[#979797]">
                    Booking reference #{order.id.slice(-8)}
                  </p>
                </div>
              </div>

              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                  order.paymentStatus === "PAID"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-[#ffb700]/45 bg-[#ffb700]/20 text-[#000000] dark:text-[#ffb700]"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    order.paymentStatus === "PAID"
                      ? "bg-emerald-500"
                      : "bg-[#ffb700]"
                  )}
                />
                {order.paymentStatus === "PAID" ? "Paid" : "Payment Pending"}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                  <Wrench className="size-3.5" aria-hidden="true" />
                  Equipment
                </p>
                <p className="mt-1.5 font-semibold text-[#000000] dark:text-white">
                  {order.equipmentName}
                </p>
              </div>

              <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Rental Period
                </p>
                <p className="mt-1.5 font-semibold text-[#000000] dark:text-white">
                  {formatPeriodDate(order.startDate)} –{" "}
                  {formatPeriodDate(order.endDate)}
                </p>
                <p className="mt-0.5 text-xs text-[#979797]">
                  {formatUnits(order.units, order.rentalType)} ·{" "}
                  {order.rentalType}
                </p>
              </div>

              <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                  <CreditCard className="size-3.5" aria-hidden="true" />
                  {paymentState === "paid" ? "Total Paid" : "Order Total"}
                </p>
                <p className="mt-1.5 text-lg font-bold text-[#b7555a]">
                  {formatCurrency(order.totalPrice)}
                </p>
              </div>

              <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                  <Clock className="size-3.5" aria-hidden="true" />
                  Order Status
                </p>
                <p className="mt-1.5 font-semibold text-[#000000] dark:text-white">
                  {formatStatusLabel(order.status)}
                </p>
                <p className="mt-0.5 text-xs text-[#979797]">
                  The owner will review your rental request.
                </p>
              </div>
            </div>
          </div>
        )}

        {paymentState === "error" && resolvedBookingId && (
          <div className="text-center">
            <Link
              href={
                order?.equipmentId
                  ? `/checkout/${encodeURIComponent(
                      order.equipmentId
                    )}?bookingId=${encodeURIComponent(order.id)}`
                  : "/equipments"
              }
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
              )}
            >
              {order ? "Back to Checkout" : "Browse Equipment"}
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
