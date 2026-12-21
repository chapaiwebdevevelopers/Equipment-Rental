"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  Ban,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  CreditCard,
  FilterX,
  Loader2,
  PackageCheck,
  RefreshCw,
  Search,
  User,
  UserGroup,
  Wrench,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { RENTAL_STATUSES } from "@/const/features"
import { updateBookingStatus } from "@/lib/actions/actions"
import { getMethodApi } from "@/lib/api/equipment"
import { authClient } from "@/lib/auth-client"
import { toast } from "@/lib/toast"
import { cn } from "@/lib/utils"
import type {
  BookingItem,
  BookingRecord,
  PaymentStatus,
  RentalStatus,
} from "@/type"

type RawBooking = Partial<BookingRecord> & {
  _id?: string
  paymentStatus?: string
  paidAt?: string
}

type BookingsApiResponse =
  RawBooking[] | { data?: RawBooking[]; bookings?: RawBooking[] }

type AdminRentalItem = BookingItem & {
  paymentStatus: PaymentStatus
  paidAt: string
}

const PAYMENT_FILTERS: { value: PaymentStatus | "all"; label: string }[] = [
  { value: "all", label: "All Payments" },
  { value: "PENDING", label: "Pending" },
  { value: "PAID", label: "Paid" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
]

const ACTIVE_STATUSES: RentalStatus[] = [
  "CONFIRMED",
  "READY_FOR_PICKUP",
  "DELIVERED",
  "ACTIVE",
  "RETURN_REQUESTED",
]

function normalizeStatus(value: unknown): RentalStatus {
  const status = String(value ?? "PENDING")
    .trim()
    .toUpperCase()

  if (status === "APPROVED") return "CONFIRMED"

  return RENTAL_STATUSES.includes(status as RentalStatus)
    ? (status as RentalStatus)
    : "PENDING"
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  const status = String(value ?? "")
    .trim()
    .toUpperCase()

  if (status === "PAID" || status === "FAILED" || status === "CANCELLED") {
    return status
  }

  return "PENDING"
}

function normalizeBookings(raw: BookingsApiResponse): AdminRentalItem[] {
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
      paymentStatus: normalizePaymentStatus(record.paymentStatus),
      paidAt: String(record.paidAt ?? ""),
      createdAt: String(record.createdAt ?? ""),
    }
  })
}

function formatStatusLabel(status: string): string {
  return status
    .split("_")
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(" ")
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

function formatShortDate(value: string): string {
  if (!value) return ""

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatCurrency(value: number): string {
  return `$${value.toFixed(2)}`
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
  if (status === "FAILED") {
    return "border-[#b7555a]/40 bg-[#b7555a]/10 text-[#b7555a] dark:text-[#ff9aa0]"
  }
  if (status === "CANCELLED") {
    return "border-slate-500/30 bg-slate-500/10 text-slate-700 dark:text-slate-300"
  }
  return "border-[#ffb700]/45 bg-[#ffb700]/20 text-[#000000] dark:text-[#ffb700]"
}

function getPaymentLabel(status: PaymentStatus): string {
  if (status === "PAID") return "Paid"
  if (status === "FAILED") return "Failed"
  if (status === "CANCELLED") return "Cancelled"
  return "Pending"
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        getPaymentBadgeClass(status)
      )}
    >
      {status === "PAID" ? (
        <CheckCircle2 className="size-3" aria-hidden="true" />
      ) : status === "FAILED" ? (
        <XCircle className="size-3" aria-hidden="true" />
      ) : status === "CANCELLED" ? (
        <Ban className="size-3" aria-hidden="true" />
      ) : (
        <Clock className="size-3" aria-hidden="true" />
      )}
      {getPaymentLabel(status)}
    </span>
  )
}

function StatusBadge({ status }: { status: RentalStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        getStatusBadgeClass(status)
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-full",
          status === "PENDING" ? "bg-[#ffb700]" : "bg-current"
        )}
      />
      {formatStatusLabel(status)}
    </span>
  )
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accentClass,
  className,
}: {
  label: string
  value: string | number
  hint?: string
  icon: LucideIcon
  accentClass: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-2xl border border-[#d9d9d9] bg-white p-3 shadow-xs sm:p-3.5 dark:border-white/15 dark:bg-[#1e1e1e]",
        className
      )}
    >
      <span
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg sm:size-9 sm:rounded-xl",
          accentClass
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-[10px] font-semibold tracking-wider text-[#979797] uppercase sm:text-[11px]">
          {label}
        </p>
        <p className="truncate text-base font-bold text-[#000000] sm:text-lg dark:text-white">
          {value}
        </p>
        {hint && (
          <p className="truncate text-[10px] text-[#979797] sm:text-[11px]">
            {hint}
          </p>
        )}
      </div>
    </div>
  )
}

export function AllRentals() {
  const { data: session, isPending } = authClient.useSession()
  const adminId = session?.user?.id ?? ""

  const [bookings, setBookings] = useState<AdminRentalItem[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<RentalStatus | "all">("all")
  const [paymentFilter, setPaymentFilter] = useState<PaymentStatus | "all">(
    "all"
  )
  const [updatingId, setUpdatingId] = useState<string | null>(null)

  const loadBookings = useCallback(async () => {
    setIsLoading(true)
    setFetchError(null)
    try {
      const response = await getMethodApi<BookingsApiResponse>(
        "bookings",
        "GET",
        true
      )
      setBookings(normalizeBookings(response))
    } catch (error) {
      console.error("Failed to load all rentals:", error)
      setBookings([])
      setFetchError(
        error instanceof Error
          ? error.message
          : "Unable to load all rentals right now."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isPending || !adminId) return

    let cancelled = false
    Promise.resolve().then(() => {
      if (!cancelled) {
        void loadBookings()
      }
    })

    return () => {
      cancelled = true
    }
  }, [isPending, adminId, loadBookings])

  async function handleStatusUpdate(
    booking: AdminRentalItem,
    nextStatus: string
  ) {
    if (nextStatus === booking.status) return

    setUpdatingId(booking.id)
    try {
      // No ownerId: admins can update any rental on the platform.
      const result = await updateBookingStatus(
        booking.id,
        nextStatus as RentalStatus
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
        `${booking.equipmentName} is now ${formatStatusLabel(nextStatus)}.`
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
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className={cn(
                "h-16 animate-pulse rounded-2xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]",
                index === 4 && "col-span-2 sm:col-span-1"
              )}
            />
          ))}
        </div>
        <div className="h-60 animate-pulse rounded-3xl border border-[#d9d9d9] bg-white dark:border-white/15 dark:bg-[#1e1e1e]" />
      </div>
    )
  }

  if (!adminId) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-14 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
          <CalendarDays className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-[#000000] dark:text-white">
            Sign in to view all rentals
          </p>
          <p className="max-w-md text-sm text-[#979797]">
            Every rental and payment record on the platform is only available
            while you are signed in as an administrator.
          </p>
        </div>
        <Link
          href="/login?callbackUrl=%2Fdashboard%2Fadmin%2Fallrentals"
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
  const hasFilters =
    Boolean(query) || statusFilter !== "all" || paymentFilter !== "all"

  const filteredBookings = bookings.filter((booking) => {
    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter
    const matchesPayment =
      paymentFilter === "all" || booking.paymentStatus === paymentFilter
    const matchesQuery =
      !query ||
      booking.equipmentName.toLowerCase().includes(query) ||
      booking.customerId.toLowerCase().includes(query) ||
      booking.ownerId.toLowerCase().includes(query) ||
      booking.rentalType.toLowerCase().includes(query) ||
      booking.id.toLowerCase().includes(query) ||
      getPaymentLabel(booking.paymentStatus).toLowerCase().includes(query)

    return matchesStatus && matchesPayment && matchesQuery
  })

  const pendingCount = bookings.filter(
    (booking) => booking.status === "PENDING"
  ).length
  const activeCount = bookings.filter((booking) =>
    ACTIVE_STATUSES.includes(booking.status)
  ).length
  const paymentPendingCount = bookings.filter(
    (booking) => booking.paymentStatus === "PENDING"
  ).length
  const paidBookings = bookings.filter(
    (booking) => booking.paymentStatus === "PAID"
  )
  const paidRevenue = paidBookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  )

  function clearFilters() {
    setSearchQuery("")
    setStatusFilter("all")
    setPaymentFilter("all")
  }

  const emptyState = (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-2.5 py-8 text-center">
      <span className="flex size-10 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
        <CalendarDays className="size-5" aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="text-sm font-semibold text-[#000000] dark:text-white">
          {hasFilters ? "No rentals match your filters" : "No rentals yet"}
        </p>
        <p className="text-xs text-[#979797]">
          {hasFilters
            ? "Try adjusting your search, rental status, or payment status filter."
            : "When customers book equipment across the marketplace, every rental and payment will appear here."}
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
          <FilterX className="size-3.5" aria-hidden="true" />
          Clear filters
        </Button>
      ) : (
        <Link
          href="/dashboard/admin/allequipments"
          className={cn(
            buttonVariants({ size: "sm" }),
            "mt-1 h-9 rounded-full bg-[#b7555a] px-4 text-xs font-semibold text-white hover:bg-[#b7555a]/90"
          )}
        >
          <Wrench className="size-3.5" aria-hidden="true" />
          Review Equipment
        </Link>
      )}
    </div>
  )

  return (
    <div className="@container space-y-3.5">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 xl:grid-cols-5">
        <StatCard
          label="Total Rentals"
          value={bookings.length}
          icon={PackageCheck}
          accentClass="bg-[#b7555a]/10 text-[#b7555a]"
        />
        <StatCard
          label="Pending Approval"
          value={pendingCount}
          icon={Clock}
          accentClass="bg-[#ffb700]/20 text-[#8a6200] dark:text-[#ffb700]"
        />
        <StatCard
          label="In Progress"
          value={activeCount}
          icon={CalendarDays}
          accentClass="bg-sky-500/10 text-sky-700 dark:text-sky-300"
        />
        <StatCard
          label="Payment Pending"
          value={paymentPendingCount}
          icon={CreditCard}
          accentClass="bg-[#ffb700]/20 text-[#8a6200] dark:text-[#ffb700]"
        />
        <StatCard
          label="Paid Revenue"
          value={formatCurrency(paidRevenue)}
          hint={`${paidBookings.length} paid ${paidBookings.length === 1 ? "rental" : "rentals"}`}
          icon={CircleDollarSign}
          accentClass="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          className="col-span-2 sm:col-span-1"
        />
      </div>

      {/* Toolbar: search, status filter, payment filter, refresh */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-[#d9d9d9] bg-white p-3 xl:flex-row xl:items-center xl:justify-between dark:border-white/15 dark:bg-[#1e1e1e]">
        <div className="relative w-full xl:max-w-xs xl:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#979797]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search equipment, customer, owner, payment..."
            aria-label="Search rentals"
            className="h-9 w-full rounded-xl border border-[#d9d9d9] bg-white pr-3 pl-9 text-xs text-[#000000] transition-colors outline-none placeholder:text-[#979797] focus:border-[#b7555a] focus:ring-3 focus:ring-[#b7555a]/15 sm:text-sm dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as RentalStatus | "all")
            }
            aria-label="Filter by rental status"
            className="h-9 w-full min-w-0 rounded-xl border border-[#d9d9d9] bg-white px-2.5 text-xs text-[#000000] outline-none focus:border-[#b7555a] sm:w-auto sm:text-sm dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          >
            <option value="all">All Statuses</option>
            {RENTAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {formatStatusLabel(status)}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(event) =>
              setPaymentFilter(event.target.value as PaymentStatus | "all")
            }
            aria-label="Filter by payment status"
            className="h-9 w-full min-w-0 rounded-xl border border-[#d9d9d9] bg-white px-2.5 text-xs text-[#000000] outline-none focus:border-[#b7555a] sm:w-auto sm:text-sm dark:border-white/15 dark:bg-[#0d0d0d] dark:text-white"
          >
            {PAYMENT_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            onClick={() => void loadBookings()}
            disabled={isLoading}
            className="col-span-2 h-9 w-full rounded-xl border-[#d9d9d9] px-3 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] sm:w-auto sm:text-sm dark:border-white/15 dark:text-white"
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
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-3.5 py-2.5 text-xs text-[#b7555a] sm:text-sm dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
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
                <RefreshCw
                  className={cn("size-3.5", isLoading && "animate-spin")}
                  aria-hidden="true"
                />
                Try again
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile & Tablet Card View (below container width ~1000px) */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 @min-[1000px]:hidden">
        {isLoading ? (
          <div className="rounded-2xl border border-[#d9d9d9] bg-white p-6 text-center text-xs text-[#979797] sm:text-sm md:col-span-2 dark:border-white/15 dark:bg-[#1e1e1e]">
            Loading all rentals...
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-[#d9d9d9] bg-white px-4 md:col-span-2 dark:border-white/15 dark:bg-[#1e1e1e]">
            {emptyState}
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="space-y-3 rounded-2xl border border-[#d9d9d9] bg-white p-3.5 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                    <Wrench className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#000000] dark:text-white">
                      {booking.equipmentName}
                    </p>
                    <p className="truncate text-[11px] text-[#979797]">
                      {booking.rentalType || "Rental"} ·{" "}
                      {formatUnits(booking.units, booking.rentalType)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={booking.status} />
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f5f5f5] px-2.5 py-2 text-xs dark:bg-[#0d0d0d]">
                <div className="col-span-2 min-[420px]:col-span-1">
                  <span className="text-[#979797]">Rental Period</span>
                  <p className="mt-0.5 font-semibold text-[#000000] dark:text-white">
                    {formatPeriodDate(booking.startDate)} –{" "}
                    {formatPeriodDate(booking.endDate)}
                  </p>
                </div>
                <div className="col-span-2 min-[420px]:col-span-1">
                  <span className="text-[#979797]">Total Price</span>
                  <p className="mt-0.5 font-semibold text-[#b7555a]">
                    {formatCurrency(booking.totalPrice)}
                  </p>
                  <p className="text-[11px] text-[#979797]">
                    {formatCurrency(booking.unitPrice)} /{" "}
                    {booking.rentalType.toLowerCase() || "unit"}
                  </p>
                </div>

                <div className="col-span-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#d9d9d9]/70 pt-2 dark:border-white/10">
                  <span className="inline-flex items-center gap-1.5 text-[#979797]">
                    <CreditCard className="size-3.5" aria-hidden="true" />
                    Payment Status
                  </span>
                  <div className="text-right">
                    <PaymentBadge status={booking.paymentStatus} />
                    {booking.paymentStatus === "PAID" && booking.paidAt && (
                      <p className="mt-1 text-[11px] text-[#979797]">
                        Paid {formatShortDate(booking.paidAt)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="col-span-2 grid grid-cols-2 gap-2 border-t border-[#d9d9d9]/70 pt-2 dark:border-white/10">
                  <div className="min-w-0">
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
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 text-[#979797]">
                      <UserGroup className="size-3.5" aria-hidden="true" />
                      Owner
                    </span>
                    <p
                      title={booking.ownerId}
                      className="mt-0.5 truncate font-mono text-[11px] font-medium text-[#000000] dark:text-white"
                    >
                      {booking.ownerId || "—"}
                    </p>
                  </div>
                  <p className="col-span-2 text-[11px] text-[#979797]">
                    Requested {formatDateTime(booking.createdAt)}
                  </p>
                </div>

                <div className="col-span-2 flex items-center gap-2 border-t border-[#d9d9d9]/70 pt-2 dark:border-white/10">
                  <label
                    htmlFor={`mobile-admin-status-${booking.id}`}
                    className="shrink-0 text-[#979797]"
                  >
                    Update Status
                  </label>
                  <select
                    id={`mobile-admin-status-${booking.id}`}
                    value={booking.status}
                    onChange={(event) =>
                      void handleStatusUpdate(booking, event.target.value)
                    }
                    disabled={updatingId === booking.id}
                    aria-label={`Update status for ${booking.equipmentName}`}
                    className="h-8 min-w-0 flex-1 rounded-lg border border-[#d9d9d9] bg-white px-2 text-[11px] font-medium text-[#000000] outline-none focus:border-[#b7555a] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
                  >
                    {RENTAL_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {formatStatusLabel(status)}
                      </option>
                    ))}
                  </select>
                  {updatingId === booking.id && (
                    <Loader2
                      className="size-3.5 shrink-0 animate-spin text-[#b7555a]"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View (container >= 1000px) */}
      <div className="hidden overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs @min-[1000px]:block dark:border-white/15 dark:bg-[#1e1e1e]">
        <div className="max-h-[max(16rem,calc(100svh_-_23rem))] overflow-auto">
          <table className="w-full min-w-[970px] border-collapse text-left text-[13px]">
            <thead className="sticky top-0 z-10">
              <tr className="border-b border-[#d9d9d9] bg-[#f5f5f5] text-[11px] font-semibold tracking-wider text-[#979797] uppercase dark:border-white/10 dark:bg-[#141414]">
                <th
                  scope="col"
                  className="rounded-tl-3xl px-3.5 py-2.5 xl:px-4"
                >
                  Equipment
                </th>
                <th scope="col" className="px-2.5 py-2.5 xl:px-3">
                  Customer
                </th>
                <th scope="col" className="px-2.5 py-2.5 xl:px-3">
                  Owner
                </th>
                <th scope="col" className="px-2.5 py-2.5 xl:px-3">
                  Rental & Period
                </th>
                <th scope="col" className="px-2.5 py-2.5 xl:px-3">
                  Total
                </th>
                <th scope="col" className="px-2.5 py-2.5 xl:px-3">
                  Status
                </th>
                <th scope="col" className="px-2.5 py-2.5 xl:px-3">
                  Payment
                </th>
                <th
                  scope="col"
                  className="rounded-tr-3xl px-3.5 py-2.5 text-right xl:px-4"
                >
                  Update Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#d9d9d9]/70 dark:divide-white/10">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-xs text-[#979797]"
                  >
                    Loading all rentals...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5">
                    {emptyState}
                  </td>
                </tr>
              ) : (
                filteredBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors hover:bg-[#f5f5f5]/60 dark:hover:bg-white/5"
                  >
                    <td className="max-w-[185px] px-3.5 py-2 xl:max-w-[210px] xl:px-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#b7555a]/10 text-[#b7555a]">
                          <Wrench className="size-4" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#000000] dark:text-white">
                            {booking.equipmentName}
                          </p>
                          {booking.equipmentId && (
                            <p
                              title={booking.equipmentId}
                              className="truncate font-mono text-[10px] text-[#979797]"
                            >
                              #{booking.equipmentId.slice(-8)}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="max-w-[150px] px-2.5 py-2 xl:px-3">
                      <p
                        title={booking.customerId}
                        className="truncate font-mono text-[11px] font-medium text-[#000000] dark:text-white"
                      >
                        {booking.customerId || "—"}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#979797]">
                        {formatDateTime(booking.createdAt)}
                      </p>
                    </td>

                    <td className="max-w-[130px] px-2.5 py-2 xl:px-3">
                      <p
                        title={booking.ownerId}
                        className="truncate font-mono text-[11px] font-medium text-[#000000] dark:text-white"
                      >
                        {booking.ownerId || "—"}
                      </p>
                    </td>

                    <td className="px-2.5 py-2 xl:px-3">
                      <p className="font-medium whitespace-nowrap text-[#000000] dark:text-white">
                        {booking.rentalType || "—"}
                        <span className="ml-1 text-[11px] font-normal text-[#979797]">
                          · {formatUnits(booking.units, booking.rentalType)}
                        </span>
                      </p>
                      <p className="mt-0.5 text-[11px] whitespace-nowrap text-[#979797]">
                        {formatPeriodDate(booking.startDate)} –{" "}
                        {formatPeriodDate(booking.endDate)}
                      </p>
                    </td>

                    <td className="px-2.5 py-2 whitespace-nowrap xl:px-3">
                      <p className="font-semibold text-[#b7555a]">
                        {formatCurrency(booking.totalPrice)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#979797]">
                        {formatCurrency(booking.unitPrice)} /{" "}
                        {booking.rentalType.toLowerCase() || "unit"}
                      </p>
                    </td>

                    <td className="px-2.5 py-2 xl:px-3">
                      <StatusBadge status={booking.status} />
                    </td>

                    <td className="px-2.5 py-2 xl:px-3">
                      <PaymentBadge status={booking.paymentStatus} />
                      {booking.paymentStatus === "PAID" && booking.paidAt && (
                        <p className="mt-0.5 text-[10px] whitespace-nowrap text-[#979797]">
                          Paid {formatShortDate(booking.paidAt)}
                        </p>
                      )}
                    </td>

                    <td className="px-3.5 py-2 text-right xl:px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <select
                          value={booking.status}
                          onChange={(event) =>
                            void handleStatusUpdate(booking, event.target.value)
                          }
                          disabled={updatingId === booking.id}
                          aria-label={`Update status for ${booking.equipmentName}`}
                          className="h-8 min-w-[128px] rounded-lg border border-[#d9d9d9] bg-white px-2 text-[11px] font-medium text-[#000000] outline-none focus:border-[#b7555a] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
                        >
                          {RENTAL_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {formatStatusLabel(status)}
                            </option>
                          ))}
                        </select>
                        {updatingId === booking.id && (
                          <Loader2
                            className="size-3.5 shrink-0 animate-spin text-[#b7555a]"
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
    </div>
  )
}
