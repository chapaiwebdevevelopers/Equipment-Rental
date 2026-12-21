"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CircleDollarSign,
  Clock,
  Loader2,
  PackageCheck,
  RefreshCw,
  Search,
  User,
  Wrench,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { RENTAL_STATUSES } from "@/const/features"
import { updateBookingStatus } from "@/lib/actions/actions"
import { getMethodApi } from "@/lib/api/equipment"
import { authClient } from "@/lib/auth-client"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type { BookingItem, BookingRecord, RentalStatus } from "@/type"

type RawBooking = Partial<BookingRecord> & { _id?: string }

type BookingsApiResponse =
  | RawBooking[]
  | { data?: RawBooking[]; bookings?: RawBooking[] }



function normalizeStatus(value: unknown): RentalStatus {
  const status = String(value ?? "PENDING").trim().toUpperCase()

  if (status === "APPROVED") return "CONFIRMED"

  return RENTAL_STATUSES.includes(status as RentalStatus)
    ? (status as RentalStatus)
    : "PENDING"
}

function formatStatusLabel(status: RentalStatus): string {
  return status
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ")
}

function normalizeBookings(raw: BookingsApiResponse): BookingItem [] {
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.data)
      ? raw.data
      : Array.isArray(raw?.bookings)
        ? raw.bookings
        : []

  return list.map((record, index) => {
    const units = Number(record.units ?? 0)
    const totalPrice = Number(record.totalPrice ?? 0)
    const fallbackUnitPrice = units > 0 ? totalPrice / units : 0
    const unitPrice = Number(record.unitPrice ?? fallbackUnitPrice)

    return {
      id: String(
        record.id || record._id || `${record.equipmentId ?? "booking"}-${index}`
      ),
      equipmentId: String(record.equipmentId ?? ""),
      equipmentName: record.equipmentName?.trim() || "Untitled equipment",
      customerId: String(record.customerId ?? ""),
      ownerId: String(record.ownerId ?? ""),
      rentalType: record.rentalType ?? "",
      startDate: String(record.startDate ?? ""),
      endDate: String(record.endDate ?? ""),
      units: Number.isFinite(units) ? units : 0,
      unitPrice: Number.isFinite(unitPrice) ? unitPrice : 0,
      totalPrice: Number.isFinite(totalPrice) ? totalPrice : 0,
      status: normalizeStatus(record.status),
      createdAt: String(record.createdAt ?? ""),
    }
  })
}

function formatPeriodDate(value: string): string {
  if (!value) return "—"

  const monthMatch = /^(\d{4})-(\d{2})$/.exec(value)
  if (monthMatch) {
    const date = new Date(
      Number(monthMatch[1]),
      Number(monthMatch[2]) - 1,
      1
    )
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

function formatDateTime(value: string): string {
  if (!value) return "—"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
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

function formatCurrency(value: number): string {
  return `$${value.toFixed(2)}`
}

export function formatUnits(units: number, rentalType: string): string {
  if (rentalType === "Monthly") {
    return `${units} ${units === 1 ? "month" : "months"}`
  }
  if (rentalType === "Weekly") {
    return `${units} ${units === 1 ? "week" : "weeks"}`
  }
  return `${units} ${units === 1 ? "day" : "days"}`
}

export function OwnerEquipmentRentals() {
  const { data: session, isPending } = authClient.useSession()
  const ownerId = session?.user?.id ?? ""

  const [bookings, setBookings] = useState<BookingItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<RentalStatus | "all">("all")
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const loadBookings = useCallback(async () => {
    if (!ownerId) {
      setBookings([])
      return
    }

    setIsLoading(true)
    setFetchError(null)
    try {
      const response = await getMethodApi<BookingsApiResponse>(
        `bookings?ownerId=${encodeURIComponent(ownerId)}`,
        "GET",
        true
      )
      setBookings(normalizeBookings(response))
    } catch (error) {
      console.error("Failed to load bookings:", error)
      setBookings([])
      setFetchError(
        error instanceof Error
          ? error.message
          : "Unable to load your equipment rentals."
      )
    } finally {
      setIsLoading(false)
    }
  }, [ownerId])

  useEffect(() => {
    if (isPending || !ownerId) return

    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadBookings()
      }
    })

    return () => {
      cancelled = true
    }
  }, [isPending, ownerId, loadBookings])

  async function handleStatusUpdate(booking: BookingItem, nextStatus: string) {
    if (nextStatus === booking.status) return

    setUpdatingId(booking.id)
    try {
      const result = await updateBookingStatus(
        booking.id,
        nextStatus as RentalStatus,
        ownerId
      )

      if (result?.matchedCount === 0) {
        throw new Error("Booking not found.")
      }

      setBookings((prev) =>
        prev.map((item) =>
          item.id === booking.id
            ? { ...item, status: nextStatus as RentalStatus }
            : item
        )
      )
      toast.success(
        "Booking status updated",
        `${booking.equipmentName} is now ${formatStatusLabel(
          nextStatus as RentalStatus
        )}.`
      )
    } catch (error) {
      console.error("Failed to update booking status:", error)
      toast.error(
        "Could not update booking status",
        error instanceof Error ? error.message : "Please try again."
      )
    } finally {
      setUpdatingId(null)
    }
  }

  if (isPending) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-2xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]" />
      </div>
    )
  }

  if (!ownerId) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
          <CalendarDays className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#000000] dark:text-white">
            Sign in to view your equipment rentals
          </p>
          <p className="max-w-md text-sm text-[#979797]">
            Rental requests for your listed equipment are only available while
            you are signed in as an owner.
          </p>
        </div>
        <Link
          href="/login?callbackUrl=%2Fdashboard%2Fowner%2Fmyequipmentrental"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-10 rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
          )}
        >
          Log in to continue
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    )
  }

  const query = searchQuery.trim().toLowerCase()
  const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter
    const matchesQuery =
      !query ||
      booking.equipmentName.toLowerCase().includes(query) ||
      booking.customerId.toLowerCase().includes(query) ||
      booking.rentalType.toLowerCase().includes(query)

    return matchesStatus && matchesQuery
  })

  const totalValue = bookings
    .filter(
      (booking) =>
        booking.status !== "CANCELLED" && booking.status !== "REJECTED"
    )
    .reduce((sum, booking) => sum + booking.totalPrice, 0)
  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length
  const activeCount = bookings.filter((booking) =>
    [
      "CONFIRMED",
      "READY_FOR_PICKUP",
      "DELIVERED",
      "ACTIVE",
      "RETURN_REQUESTED",
    ].includes(booking.status)
  ).length

  const emptyState = (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-3 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
        <CalendarDays className="size-6" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#000000] dark:text-white">
          No rental requests found
        </p>
        <p className="text-xs text-[#979797]">
          {searchQuery || statusFilter !== "all"
            ? "Try adjusting your search or status filter."
            : "When customers book your equipment, their rental details will appear here."}
        </p>
      </div>
      {!searchQuery && statusFilter === "all" && (
        <Link
          href="/dashboard/owner/myequipment"
          className={cn(
            buttonVariants({ size: "sm" }),
            "mt-1 h-9 rounded-full bg-[#b7555a] px-4 text-xs font-semibold text-white hover:bg-[#b7555a]/90"
          )}
        >
          <Wrench className="size-3.5" aria-hidden="true" />
          View My Equipment
        </Link>
      )}
    </div>
  )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wider text-[#979797] uppercase">
              Total Rentals
            </span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#b7555a]/10 text-[#b7555a]">
              <PackageCheck className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#000000] dark:text-white">
            {bookings.length}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wider text-[#979797] uppercase">
              Pending
            </span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-[#ffb700]/20 text-[#b7555a] dark:text-[#ffb700]">
              <Clock className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#000000] dark:text-white">
            {pendingCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wider text-[#979797] uppercase">
              In Progress
            </span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-600 dark:text-sky-300">
              <CalendarDays className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#000000] dark:text-white">
            {activeCount}
          </p>
        </div>

        <div className="rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold tracking-wider text-[#979797] uppercase">
              Rental Value
            </span>
            <span className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-300">
              <CircleDollarSign className="size-4" aria-hidden="true" />
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#b7555a]">
            {formatCurrency(totalValue)}
          </p>
        </div>
      </div>

      {/* Toolbar: search, status filter, refresh */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#d9d9d9] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/15 dark:bg-[#1e1e1e]">
        <div className="relative flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search equipment, customer, type..."
            aria-label="Search rentals"
            className="h-10 w-full rounded-xl border border-[#d9d9d9] bg-white pr-3.5 pl-10 text-sm text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as RentalStatus | "all")
            }
            aria-label="Filter by rental status"
            className="h-10 rounded-xl border border-[#d9d9d9] bg-white px-3 text-sm text-[#000000] outline-none focus:border-[#b7555a] dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          >
            <option value="all">All Statuses</option>
            {RENTAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {formatStatusLabel(status)}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            onClick={() => void loadBookings()}
            disabled={isLoading}
            className="h-10 rounded-xl border-[#d9d9d9] px-3.5 text-sm font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
          >
            <RefreshCw
              className={cn("size-4", isLoading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </Button>
        </div>
      </div>

      {fetchError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div className="space-y-2">
            <span>{fetchError}</span>
            <div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => void loadBookings()}
                disabled={isLoading}
                className="h-8 rounded-lg border-[#b7555a]/40 text-xs font-medium text-[#b7555a] hover:bg-[#b7555a] hover:text-white"
              >
                {isLoading ? (
                  <RefreshCw
                    className="size-3.5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                )}
                Try again
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Card View (< lg) */}
      <div className="space-y-3 lg:hidden">
        {isLoading ? (
          <div className="rounded-2xl border border-[#d9d9d9] bg-white p-8 text-center text-sm text-[#979797] dark:border-white/15 dark:bg-[#1e1e1e]">
            Loading your equipment rentals...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-[#d9d9d9] bg-white px-4 dark:border-white/15 dark:bg-[#1e1e1e]">
            {emptyState}
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="space-y-4 rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                    <Wrench className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#000000] dark:text-white">
                      {booking.equipmentName}
                    </p>
                    <p className="truncate text-xs text-[#979797]">
                      {booking.rentalType || "Rental"} ·{" "}
                      {formatUnits(booking.units, booking.rentalType)}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                    getStatusBadgeClass(booking.status)
                  )}
                >
                  {formatStatusLabel(booking.status)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f5f5f5] px-3 py-2.5 text-xs dark:bg-[#0d0d0d]">
                <div>
                  <span className="text-[#979797]">Rental Period</span>
                  <p className="mt-0.5 font-semibold text-[#000000] dark:text-white">
                    {formatPeriodDate(booking.startDate)} –{" "}
                    {formatPeriodDate(booking.endDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[#979797]">Total Price</span>
                  <p className="mt-0.5 font-semibold text-[#b7555a]">
                    {formatCurrency(booking.totalPrice)}
                  </p>
                  <p className="text-[11px] text-[#979797]">
                    {formatCurrency(booking.unitPrice)} /{" "}
                    {booking.rentalType.toLowerCase() || "unit"}
                  </p>
                </div>
                <div className="col-span-2 border-t border-[#d9d9d9]/70 pt-2 dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-[#979797]">
                    <User className="size-3.5" aria-hidden="true" />
                    Customer
                  </span>
                  <p
                    title={booking.customerId}
                    className="mt-0.5 truncate font-mono text-[11px] font-medium text-[#000000] dark:text-white"
                  >
                    {booking.customerId || "—"}
                  </p>
                  <p className="mt-1 text-[11px] text-[#979797]">
                    Requested {formatDateTime(booking.createdAt)}
                  </p>
                </div>
                <div className="col-span-2 border-t border-[#d9d9d9]/70 pt-2 dark:border-white/10">
                  <label
                    htmlFor={`mobile-status-${booking.id}`}
                    className="text-[#979797]"
                  >
                    Update Status
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <select
                      id={`mobile-status-${booking.id}`}
                      value={booking.status}
                      onChange={(event) =>
                        void handleStatusUpdate(booking, event.target.value)
                      }
                      disabled={updatingId === booking.id}
                      aria-label={`Update status for ${booking.equipmentName}`}
                      className="h-9 flex-1 rounded-lg border border-[#d9d9d9] bg-white px-2.5 text-xs font-medium text-[#000000] outline-none focus:border-[#b7555a] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
                    >
                      {RENTAL_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {formatStatusLabel(status)}
                        </option>
                      ))}
                    </select>
                    {updatingId === booking.id && (
                      <Loader2
                        className="size-4 shrink-0 animate-spin text-[#b7555a]"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View (>= lg) */}
      <div className="hidden overflow-x-auto rounded-3xl border border-[#d9d9d9] bg-white shadow-xs lg:block dark:border-white/15 dark:bg-[#1e1e1e]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#d9d9d9] bg-[#f5f5f5]/80 text-xs font-semibold tracking-wider text-[#979797] uppercase dark:border-white/10 dark:bg-[#0d0d0d]/60">
              <th scope="col" className="rounded-tl-3xl px-4 py-3.5 xl:px-5">
                Equipment
              </th>
              <th scope="col" className="px-3 py-3.5 xl:px-4">
                Customer
              </th>
              <th scope="col" className="px-3 py-3.5 xl:px-4">
                Rental
              </th>
              <th scope="col" className="px-3 py-3.5 xl:px-4">
                Period
              </th>
              <th scope="col" className="px-3 py-3.5 xl:px-4">
                Total
              </th>
              <th scope="col" className="px-3 py-3.5 xl:px-4">
                Status
              </th>
              <th
                scope="col"
                className="rounded-tr-3xl px-4 py-3.5 text-right xl:px-5"
              >
                Update Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#d9d9d9]/70 dark:divide-white/10">
            {isLoading ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-12 text-center text-sm text-[#979797]"
                >
                  Loading your equipment rentals...
                </td>
              </tr>
            ) : filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5">
                  {emptyState}
                </td>
              </tr>
            ) : (
              filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  className="transition-colors hover:bg-[#f5f5f5]/60 dark:hover:bg-white/5"
                >
                  <td className="max-w-[220px] px-4 py-3.5 xl:max-w-[250px] xl:px-5">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                        <Wrench className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#000000] dark:text-white">
                          {booking.equipmentName}
                        </p>
                        {booking.equipmentId && (
                          <p
                            title={booking.equipmentId}
                            className="truncate font-mono text-[11px] text-[#979797]"
                          >
                            #{booking.equipmentId.slice(-8)}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="max-w-[190px] px-3 py-3.5 xl:px-4">
                    <p
                      title={booking.customerId}
                      className="truncate font-mono text-xs font-medium text-[#000000] dark:text-white"
                    >
                      {booking.customerId || "—"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#979797]">
                      {formatDateTime(booking.createdAt)}
                    </p>
                  </td>

                  <td className="px-3 py-3.5 xl:px-4">
                    <p className="font-medium text-[#000000] dark:text-white">
                      {booking.rentalType || "—"}
                    </p>
                    <p className="mt-0.5 text-xs text-[#979797]">
                      {formatUnits(booking.units, booking.rentalType)}
                    </p>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                    <p className="font-medium text-[#000000] dark:text-white">
                      {formatPeriodDate(booking.startDate)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#979797]">
                      to {formatPeriodDate(booking.endDate)}
                    </p>
                  </td>

                  <td className="px-3 py-3.5 whitespace-nowrap xl:px-4">
                    <p className="font-semibold text-[#b7555a]">
                      {formatCurrency(booking.totalPrice)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#979797]">
                      {formatCurrency(booking.unitPrice)} /{" "}
                      {booking.rentalType.toLowerCase() || "unit"}
                    </p>
                  </td>

                  <td className="px-3 py-3.5 xl:px-4">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                        getStatusBadgeClass(booking.status)
                      )}
                    >
                      {formatStatusLabel(booking.status)}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right xl:px-5">
                    <div className="flex items-center justify-end gap-2">
                      <select
                        value={booking.status}
                        onChange={(event) =>
                          void handleStatusUpdate(booking, event.target.value)
                        }
                        disabled={updatingId === booking.id}
                        aria-label={`Update status for ${booking.equipmentName}`}
                        className="h-9 min-w-[165px] rounded-lg border border-[#d9d9d9] bg-white px-2.5 text-xs font-medium text-[#000000] outline-none focus:border-[#b7555a] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
                      >
                        {RENTAL_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {formatStatusLabel(status)}
                          </option>
                        ))}
                      </select>
                      {updatingId === booking.id && (
                        <Loader2
                          className="size-4 shrink-0 animate-spin text-[#b7555a]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
