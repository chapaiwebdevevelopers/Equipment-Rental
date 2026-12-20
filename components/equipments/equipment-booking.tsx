"use client"

import { useEffect, useState, type FormEvent } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Info,
  Loader2,
  LogIn,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { createBooking } from "@/lib/actions/actions"
import { authClient } from "@/lib/auth-client"
import {
  getBookingEstimate,
  toDateInputValue,
  toMonthInputValue,
} from "@/lib/booking"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { EquipmentItem } from "@/type"

const INPUT_CLASS =
  "h-11 w-full rounded-xl border border-[#d9d9d9] bg-white px-3.5 text-sm text-[#000000] transition-colors outline-none [color-scheme:light] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white dark:[color-scheme:dark]"

export function EquipmentBooking({ equipment }: { equipment: EquipmentItem }) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const userId = session?.user?.id ?? ""
  

  const isMonthly = equipment.rentalType === "Monthly"
  const [start, setStart] = useState("")
  const [end, setEnd] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  

  // Default to today/current month after mount so the server and client
  // render the same empty inputs (no timezone hydration mismatch).
  useEffect(() => {
    const today = new Date()
    const value = isMonthly ? toMonthInputValue(today) : toDateInputValue(today)
    const timer = window.setTimeout(() => {
      setStart(value)
      setEnd(value)
    }, 0)

    return () => window.clearTimeout(timer)
  }, [isMonthly])

  const startValue = start
  const endValue = end

  const estimate = getBookingEstimate(
    equipment.rentalPrice,
    equipment.rentalType,
    startValue,
    endValue
  )
  const isUnavailable =
    equipment.availableQuantity <= 0 ||
    equipment.status === "Rented" ||
    equipment.status === "Maintenance"

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!userId) {
      toast.info(
        "Sign in to book",
        "Log in as a customer to send a booking request."
      )
      router.push(
        `/login?callbackUrl=${encodeURIComponent(pathname || "/equipments")}`
      )
      return
    }

    if(session?.user.role !=="customer"){
      toast.info(
        "Only Customer Allowed to Book",
        "Log in as a customer to send a booking request."
      )
      return
    }

    if (estimate.status === "invalid") {
      toast.error("Invalid rental period", estimate.message)
      return
    }

    if (estimate.status !== "valid") {
      toast.error(
        "Select a rental period",
        "Choose both a start and an end date before booking."
      )
      return
    }

    setIsSubmitting(true)
    try {
      const bookingResult = await createBooking({
        equipmentId: equipment.id || equipment._id || "",
        customerId: userId,
        ownerId: equipment.ownerId,
        rentalType: equipment.rentalType,
        startDate: startValue,
        endDate: endValue,
        units: estimate.units,
        totalPrice: estimate.totalPrice,
      })
      const bookingId =
        bookingResult?.booking?.id || bookingResult?.insertedId || ""

      toast.success(
        "Booking request sent",
        `${estimate.units} ${
          estimate.unitLabel
        } for $${estimate.totalPrice.toFixed(2)}. The owner will review it.`
      )
      router.push(
        bookingId
          ? `/checkout/${encodeURIComponent(
              equipment.id
            )}?bookingId=${encodeURIComponent(bookingId)}`
          : `/checkout/${encodeURIComponent(equipment.id)}`
      )
    } catch (error) {
      toast.error(
        "Could not send booking request",
        error instanceof Error ? error.message : "Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const isSubmitDisabled =
    isPending || isSubmitting || isUnavailable || estimate.status !== "valid"

  return (
    <div className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
      <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
          <CalendarDays className="size-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-[#000000] dark:text-white">
            Book This Equipment
          </h2>
          <p className="text-xs text-[#979797]">
            {isMonthly
              ? "Choose your start and end month."
              : "Choose your start and end date."}
          </p>
        </div>
      </div>

      {isUnavailable && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>This equipment is not currently available for booking.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="booking-start"
              className="block text-xs font-medium text-[#979797]"
            >
              {isMonthly ? "From month" : "From date"}
            </label>
            <input
              id="booking-start"
              type={isMonthly ? "month" : "date"}
              value={startValue}
              onChange={(event) => setStart(event.target.value)}
              disabled={isUnavailable || isSubmitting}
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="booking-end"
              className="block text-xs font-medium text-[#979797]"
            >
              {isMonthly ? "To month" : "To date"}
            </label>
            <input
              id="booking-end"
              type={isMonthly ? "month" : "date"}
              value={endValue}
              min={startValue || undefined}
              onChange={(event) => setEnd(event.target.value)}
              disabled={isUnavailable || isSubmitting}
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-[#979797]">
          <Info className="size-3.5 shrink-0" aria-hidden="true" />
          {isMonthly
            ? "The start and end months are both counted."
            : "The start and end dates are both counted in the total."}
        </p>

        {estimate.status === "incomplete" && (
          <p className="rounded-2xl border border-dashed border-[#d9d9d9] px-4 py-3 text-sm text-[#979797] dark:border-white/15">
            Select a rental period to see the total price.
          </p>
        )}

        {estimate.status === "invalid" && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
          >
            <AlertCircle
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <span>{estimate.message}</span>
          </div>
        )}

        {estimate.status === "valid" && (
          <div className="space-y-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-4 dark:border-white/10 dark:bg-[#0d0d0d]">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[#979797]">Rental price</span>
              <span className="font-medium text-[#000000] dark:text-white">
                ${equipment.rentalPrice.toFixed(2)} /{" "}
                {equipment.rentalType.toLowerCase()}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-[#979797]">Duration</span>
              <span className="font-medium text-[#000000] dark:text-white">
                {estimate.units} {estimate.unitLabel}
              </span>
            </div>

            {estimate.rawWeeks !== null && estimate.days !== null && (
              <div className="rounded-xl bg-[#b7555a]/5 px-3 py-2 text-[11px] leading-relaxed text-[#b7555a] dark:bg-[#b7555a]/10">
                {estimate.days} day{estimate.days === 1 ? "" : "s"} ÷ 7 ={" "}
                {Number(estimate.rawWeeks.toFixed(2))} week
                {estimate.rawWeeks === 1 ? "" : "s"} → rounded up to{" "}
                {estimate.units} {estimate.unitLabel}.
              </div>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-[#d9d9d9]/70 pt-3 dark:border-white/10">
              <span className="text-sm font-semibold text-[#000000] dark:text-white">
                Total
              </span>
              <span className="text-xl font-bold text-[#b7555a]">
                ${estimate.totalPrice.toFixed(2)}
              </span>
            </div>
          </div>
        )}

        <Button
          type="submit"
          disabled={isSubmitDisabled}
          className={cn(
            "h-11 w-full rounded-xl text-sm font-semibold text-white shadow-sm transition-all",
            userId
              ? "bg-[#b7555a] shadow-[#b7555a]/20 hover:bg-[#b7555a]/90"
              : "bg-[#0d0d0d] hover:bg-[#0d0d0d]/90 dark:bg-white dark:text-[#000000] dark:hover:bg-white/90"
          )}
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : userId ? (
            <CheckCircle2 className="size-4" aria-hidden="true" />
          ) : (
            <LogIn className="size-4" aria-hidden="true" />
          )}
          {isSubmitting
            ? "Sending request..."
            : userId
              ? "Request Booking"
              : "Log in to Book"}
        </Button>
      </form>
    </div>
  )
}
