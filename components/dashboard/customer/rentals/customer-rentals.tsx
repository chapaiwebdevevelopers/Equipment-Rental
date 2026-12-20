"use client"

import { useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Eye,
  MapPin,
  PackageCheck,
  RefreshCw,
  Search,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { RENTAL_STATUSES } from "@/const/features"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { cn } from "@/lib/utils"
import type {
  CheckoutOrder,
  PaymentStatus,
  RentalStatus,
} from "@/type"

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

function formatBookedDate(value: string): string {
  if (!value) return "—"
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

function formatStatusLabel(status: string): string {
  return status
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ")
}

function getRateUnit(rentalType: string): string {
  if (rentalType === "Monthly") return "month"
  if (rentalType === "Weekly") return "week"
  return "day"
}

function getStatusBadgeClass(status: RentalStatus): string {
  switch (status) {
    case "CONFIRMED":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
    case "READY_FOR_PICKUP":
      return "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300"
    case "DELIVERED":
      return "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300"
    case "ACTIVE":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
    case "RETURN_REQUESTED":
      return "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300"
    case "RETURNED":
      return "border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300"
    case "COMPLETED":
      return "border-[#b7555a]/35 bg-[#b7555a]/10 text-[#b7555a]"
    case "CANCELLED":
      return "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300"
    case "REJECTED":
      return "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300"
    case "OVERDUE":
      return "border-orange-600/40 bg-orange-600/15 text-orange-800 dark:text-orange-300"
    case "DISPUTED":
      return "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
    case "PENDING":
    default:
      return "border-[#ffb700]/45 bg-[#ffb700]/20 text-[#000000] dark:text-[#ffb700]"
  }
}

function getPaymentBadgeClass(status: PaymentStatus): string {
  if (status === "PAID") {
    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
  }
  if (status === "FAILED" || status === "CANCELLED") {
    return "border-[#b7555a]/40 bg-[#b7555a]/10 text-[#b7555a] dark:text-[#ff9aa0]"
  }
  return "border-[#ffb700]/45 bg-[#ffb700]/20 text-[#000000] dark:text-[#ffb700]"
}

function getPaymentLabel(status: PaymentStatus): string {
  if (status === "PAID") return "Paid"
  if (status === "FAILED") return "Payment Failed"
  if (status === "CANCELLED") return "Payment Cancelled"
  return "Payment Pending"
}

interface StatCardProps {
  label: string
  value: string | number
  icon: LucideIcon
  accentClass: string
}

function StatCard({ label, value, icon: Icon, accentClass }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          accentClass
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
          {label}
        </p>
        <p className="text-xl font-bold text-[#000000] dark:text-white">
          {value}
        </p>
      </div>
    </div>
  )
}

export function CustomerRentals({ bookings }: { bookings: CheckoutOrder[] }) {
  const router = useRouter()
  const [isRefreshing, startTransition] = useTransition()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<RentalStatus | "all">("all")

  const stats = useMemo(() => {
    const activeStatuses: RentalStatus[] = [
      "CONFIRMED",
      "READY_FOR_PICKUP",
      "DELIVERED",
      "ACTIVE",
      "RETURN_REQUESTED",
    ]

    return bookings.reduce(
      (acc, booking) => {
        const isClosed =
          booking.status === "CANCELLED" || booking.status === "REJECTED"

        if (!isClosed) {
          acc.totalValue += booking.totalPrice
        }
        if (!isClosed && booking.paymentStatus !== "PAID") {
          acc.pendingPayment += 1
        }
        if (activeStatuses.includes(booking.status)) {
          acc.active += 1
        }
        return acc
      },
      {
        total: bookings.length,
        active: 0,
        pendingPayment: 0,
        totalValue: 0,
      }
    )
  }, [bookings])

  const query = searchQuery.trim().toLowerCase()
  const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter
    const matchesQuery =
      !query ||
      booking.equipmentName.toLowerCase().includes(query) ||
      booking.id.toLowerCase().includes(query) ||
      booking.rentalType.toLowerCase().includes(query) ||
      (booking.equipment?.category ?? "").toLowerCase().includes(query) ||
      (booking.equipment?.location ?? "").toLowerCase().includes(query)

    return matchesStatus && matchesQuery
  })

  const hasFilters = Boolean(query) || statusFilter !== "all"

  function clearFilters() {
    setSearchQuery("")
    setStatusFilter("all")
  }

  function refresh() {
    startTransition(() => {
      router.refresh()
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="Total Bookings"
          value={stats.total}
          icon={PackageCheck}
          accentClass="bg-[#b7555a]/10 text-[#b7555a]"
        />
        <StatCard
          label="Active Rentals"
          value={stats.active}
          icon={CalendarDays}
          accentClass="bg-sky-500/10 text-sky-700 dark:text-sky-300"
        />
        <StatCard
          label="Pending Payment"
          value={stats.pendingPayment}
          icon={Clock}
          accentClass="bg-[#ffb700]/20 text-[#b7555a] dark:text-[#ffb700]"
        />
        <StatCard
          label="Total Value"
          value={formatCurrency(stats.totalValue)}
          icon={CreditCard}
          accentClass="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
        />
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/15 dark:bg-[#1e1e1e]">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search equipment, category, location..."
              aria-label="Search rentals"
              className="h-10 w-full rounded-xl border border-[#d9d9d9] bg-white pr-3.5 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as RentalStatus | "all")
            }
            aria-label="Filter by booking status"
            className="h-10 rounded-xl border border-[#d9d9d9] bg-white px-3 text-sm text-[#000000] outline-none focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          >
            <option value="all">All statuses</option>
            {RENTAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {formatStatusLabel(status)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#979797]">
            {filteredBookings.length} of {bookings.length} bookings
          </span>
          <Button
            type="button"
            variant="outline"
            onClick={refresh}
            disabled={isRefreshing}
            className="h-10 rounded-xl border-[#d9d9d9] px-3.5 text-sm font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
          >
            <RefreshCw
              className={cn("size-4", isRefreshing && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </Button>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
            {hasFilters ? (
              <Search className="size-6" aria-hidden="true" />
            ) : (
              <CalendarDays className="size-6" aria-hidden="true" />
            )}
          </span>
          <div className="space-y-1">
            <p className="text-base font-semibold text-[#000000] dark:text-white">
              {hasFilters ? "No matching rentals" : "No bookings yet"}
            </p>
            <p className="mx-auto max-w-md text-sm text-[#979797]">
              {hasFilters
                ? "Try a different search term or booking status."
                : "Book an equipment from the marketplace and your rental details will appear here."}
            </p>
          </div>
          {hasFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearFilters}
              className="mt-1 h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
            >
              Clear Filters
            </Button>
          ) : (
            <Link
              href="/equipments"
              className={cn(
                buttonVariants({ size: "sm" }),
                "mt-1 h-9 rounded-full bg-[#b7555a] px-4 text-xs font-semibold text-white hover:bg-[#b7555a]/90"
              )}
            >
              Browse Equipment
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-[#d9d9d9] bg-white shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
          <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#d9d9d9] bg-[#f5f5f5]/80 text-xs font-semibold tracking-wider text-[#979797] uppercase dark:border-white/10 dark:bg-[#0d0d0d]/60">
                <th scope="col" className="px-4 py-3.5 xl:px-5">
                  Equipment
                </th>
                <th scope="col" className="px-3 py-3.5 xl:px-4">
                  Booking
                </th>
                <th scope="col" className="px-3 py-3.5 xl:px-4">
                  Rental Period
                </th>
                <th scope="col" className="px-3 py-3.5 xl:px-4">
                  Duration
                </th>
                <th scope="col" className="px-3 py-3.5 xl:px-4">
                  Total
                </th>
                <th scope="col" className="px-3 py-3.5 xl:px-4">
                  Status
                </th>
                <th scope="col" className="px-3 py-3.5 xl:px-4">
                  Payment
                </th>
                <th
                  scope="col"
                  className="px-4 py-3.5 text-right xl:px-5"
                >
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d9d9d9]/70 dark:divide-white/10">
              {filteredBookings.map((booking) => {
                const equipment = booking.equipment
                const imageUrl = equipment?.imageUrl?.trim() || ""
                const hasValidImage = Boolean(
                  imageUrl && isValidHttpUrl(imageUrl)
                )
                const isClosed =
                  booking.status === "CANCELLED" ||
                  booking.status === "REJECTED"
                const canPay = booking.paymentStatus !== "PAID" && !isClosed
                const detailHref = booking.equipmentId
                  ? `/equipments/${encodeURIComponent(booking.equipmentId)}`
                  : null
                const checkoutHref = booking.equipmentId
                  ? `/checkout/${encodeURIComponent(
                      booking.equipmentId
                    )}?bookingId=${encodeURIComponent(booking.id)}`
                  : null

                return (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-[#f5f5f5]/60 dark:hover:bg-white/5"
                  >
                    {/* Equipment */}
                    <td className="max-w-[260px] px-4 py-3.5 xl:px-5">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="size-12 shrink-0 overflow-hidden rounded-xl border border-[#d9d9d9] bg-[#f5f5f5] dark:border-white/10 dark:bg-[#0d0d0d]">
                          {hasValidImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={imageUrl}
                              alt={booking.equipmentName}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-[#979797]">
                              <Wrench className="size-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#000000] dark:text-white">
                            {booking.equipmentName}
                          </p>
                          <p className="truncate text-xs text-[#979797]">
                            {equipment?.category || "Uncategorized"}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-[11px] text-[#979797]">
                            <MapPin
                              className="size-3 shrink-0 text-[#b7555a]"
                              aria-hidden="true"
                            />
                            {equipment?.location || "Location not specified"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Booking */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <p className="font-mono text-xs font-medium text-[#000000] dark:text-white">
                        #{booking.id.slice(-8)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#979797]">
                        {formatBookedDate(booking.createdAt)}
                      </p>
                    </td>

                    {/* Rental Period */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <p className="font-medium text-[#000000] dark:text-white">
                        {formatPeriodDate(booking.startDate)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#979797]">
                        to {formatPeriodDate(booking.endDate)}
                      </p>
                    </td>

                    {/* Duration */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <p className="font-medium text-[#000000] dark:text-white">
                        {formatUnits(booking.units, booking.rentalType)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#979797]">
                        {booking.rentalType}
                        {booking.quantity > 1 ? ` · Qty ${booking.quantity}` : ""}
                      </p>
                    </td>

                    {/* Total */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <p className="font-semibold text-[#b7555a]">
                        {formatCurrency(booking.totalPrice)}
                      </p>
                      <p className="mt-0.5 text-xs text-[#979797]">
                        {formatCurrency(booking.unitPrice)} /{" "}
                        {getRateUnit(booking.rentalType)}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          getStatusBadgeClass(booking.status)
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            booking.status === "PENDING"
                              ? "bg-[#ffb700]"
                              : "bg-current"
                          )}
                        />
                        {formatStatusLabel(booking.status)}
                      </span>
                    </td>

                    {/* Payment */}
                    <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                          getPaymentBadgeClass(booking.paymentStatus)
                        )}
                      >
                        {booking.paymentStatus === "PAID" ? (
                          <CheckCircle2 className="size-3" aria-hidden="true" />
                        ) : (
                          <Clock className="size-3" aria-hidden="true" />
                        )}
                        {getPaymentLabel(booking.paymentStatus)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 xl:px-5">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {detailHref && (
                          <Link
                            href={detailHref}
                            className={cn(
                              buttonVariants({
                                variant: "outline",
                                size: "sm",
                              }),
                              "h-8 rounded-lg border-[#d9d9d9] px-2.5 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                            )}
                          >
                            <Eye className="size-3.5" aria-hidden="true" />
                            View
                          </Link>
                        )}

                        {canPay && checkoutHref && (
                          <Link
                            href={checkoutHref}
                            className={cn(
                              buttonVariants({ size: "sm" }),
                              "h-8 rounded-lg bg-[#b7555a] px-2.5 text-xs font-semibold text-white shadow-sm shadow-[#b7555a]/20 hover:bg-[#b7555a]/90"
                            )}
                          >
                            <CreditCard
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            Pay Now
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
