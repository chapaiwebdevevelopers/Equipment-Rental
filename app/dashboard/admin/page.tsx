import type { Metadata } from "next"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { db } from "@/lib/db"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Admin Dashboard | Equipment Rental",
  description:
    "Platform overview with user, equipment, booking, approval, revenue, and monthly booking statistics.",
}

const USERS_COLLECTION = "user"
const EQUIPMENT_COLLECTION = "equipments"
const BOOKINGS_COLLECTION = "bookings"
const PAYMENTS_COLLECTION = "payments"

type RevenueSummaryRow = {
  totalRevenue: number
  paidPayments: number
}

type MonthlyBookingAggregationRow = {
  _id: string
  bookings: number
  revenue: number
}

type MonthlyBookingStat = {
  key: string
  label: string
  fullLabel: string
  bookings: number
  revenue: number
}

type AdminDashboardData = {
  totalUsers: number
  totalEquipment: number
  totalBookings: number
  pendingEquipment: number
  pendingBookings: number
  completedRentals: number
  totalRevenue: number
  paidPayments: number
  monthlyBookings: MonthlyBookingStat[]
  lastSixMonthsBookings: number
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value)
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const [
    totalUsers,
    totalEquipment,
    totalBookings,
    pendingEquipment,
    pendingBookings,
    completedRentals,
    revenueRows,
    monthlyRows,
  ] = await Promise.all([
    db.collection(USERS_COLLECTION).countDocuments({}),
    db.collection(EQUIPMENT_COLLECTION).countDocuments({}),
    db.collection(BOOKINGS_COLLECTION).countDocuments({}),
    db.collection(EQUIPMENT_COLLECTION).countDocuments({
      status: /^pending$/i,
    }),
    db.collection(BOOKINGS_COLLECTION).countDocuments({
      status: /^pending$/i,
    }),
    db.collection(BOOKINGS_COLLECTION).countDocuments({
      status: /^completed$/i,
    }),
    db
      .collection(PAYMENTS_COLLECTION)
      .aggregate<RevenueSummaryRow>([
        { $match: { status: /^paid$/i } },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: {
                $convert: {
                  input: "$amount",
                  to: "double",
                  onError: 0,
                  onNull: 0,
                },
              },
            },
            paidPayments: { $sum: 1 },
          },
        },
      ])
      .toArray(),
    db
      .collection(BOOKINGS_COLLECTION)
      .aggregate<MonthlyBookingAggregationRow>([
        {
          $addFields: {
            createdDate: {
              $convert: {
                input: "$createdAt",
                to: "date",
                onError: null,
                onNull: null,
              },
            },
          },
        },
        { $match: { createdDate: { $ne: null } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdDate",
              },
            },
            bookings: { $sum: 1 },
            revenue: {
              $sum: {
                $convert: {
                  input: "$totalPrice",
                  to: "double",
                  onError: 0,
                  onNull: 0,
                },
              },
            },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
  ])

  const now = new Date()
  const monthlyBookings = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth() - (5 - index),
        1
      )
    )
    const key = `${date.getUTCFullYear()}-${String(
      date.getUTCMonth() + 1
    ).padStart(2, "0")}`
    const row = monthlyRows.find((item) => item._id === key)

    return {
      key,
      label: date.toLocaleString("en-US", {
        month: "short",
        timeZone: "UTC",
      }),
      fullLabel: date.toLocaleString("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
      bookings: Number(row?.bookings ?? 0),
      revenue: Number(row?.revenue ?? 0),
    }
  })

  const revenueSummary = revenueRows[0]

  return {
    totalUsers: Number(totalUsers),
    totalEquipment: Number(totalEquipment),
    totalBookings: Number(totalBookings),
    pendingEquipment: Number(pendingEquipment),
    pendingBookings: Number(pendingBookings),
    completedRentals: Number(completedRentals),
    totalRevenue: Number(revenueSummary?.totalRevenue ?? 0),
    paidPayments: Number(revenueSummary?.paidPayments ?? 0),
    monthlyBookings,
    lastSixMonthsBookings: monthlyBookings.reduce(
      (sum, month) => sum + month.bookings,
      0
    ),
  }
}

type StatCardConfig = {
  label: string
  value: string
  hint: string
  href: string
  icon: LucideIcon
  tone: string
}

export default async function AdminDashboard() {
  let data: AdminDashboardData | null = null
  let errorMessage: string | null = null

  try {
    data = await getAdminDashboardData()
  } catch (error) {
    console.error("Failed to load admin dashboard data:", error)
    errorMessage =
      error instanceof Error
        ? error.message
        : "Unable to load dashboard statistics."
  }

  const stats: StatCardConfig[] = data
    ? [
        {
          label: "Total Users",
          value: formatNumber(data.totalUsers),
          hint: "Registered accounts",
          href: "/dashboard/admin/allusers",
          icon: Users,
          tone: "bg-[#b7555a]/10 text-[#b7555a]",
        },
        {
          label: "Total Equipment",
          value: formatNumber(data.totalEquipment),
          hint: "Listings across all owners",
          href: "/dashboard/admin/allequipments",
          icon: Wrench,
          tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
        },
        {
          label: "Total Bookings",
          value: formatNumber(data.totalBookings),
          hint: "Rental bookings created",
          href: "/dashboard/admin/allrentals",
          icon: CalendarDays,
          tone: "bg-[#ffb700]/20 text-[#8a6200] dark:text-[#ffb700]",
        },
        {
          label: "Pending Approvals",
          value: formatNumber(data.pendingEquipment + data.pendingBookings),
          hint: `${formatNumber(data.pendingEquipment)} equipment · ${formatNumber(
            data.pendingBookings
          )} bookings`,
          href: "/dashboard/admin/allequipments",
          icon: Clock,
          tone: "bg-[#ffb700]/20 text-[#8a6200] dark:text-[#ffb700]",
        },
        {
          label: "Completed Rentals",
          value: formatNumber(data.completedRentals),
          hint: "Bookings marked completed",
          href: "/dashboard/admin/allrentals",
          icon: CheckCircle2,
          tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        },
        {
          label: "Total Revenue",
          value: formatCurrency(data.totalRevenue),
          hint: `${formatNumber(data.paidPayments)} paid ${
            data.paidPayments === 1 ? "payment" : "payments"
          }`,
          href: "/dashboard/admin/allrentals",
          icon: CircleDollarSign,
          tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        },
      ]
    : []

  const maxMonthlyBookings = Math.max(
    ...(data?.monthlyBookings.map((month) => month.bookings) ?? [0]),
    1
  )

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Admin Control
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          Dashboard
        </h1>
        <p className="text-sm text-[#979797]">
          Overview of users, equipment, bookings, approvals, revenue, and
          monthly booking activity.
        </p>
      </div>

      {errorMessage || !data ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Unable to load dashboard statistics
            {errorMessage ? `: ${errorMessage}` : "."}
          </span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => (
              <Link
                key={stat.label}
                href={stat.href}
                className="group flex items-center gap-3.5 rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs transition-colors hover:border-[#b7555a]/40 sm:p-5 dark:border-white/15 dark:bg-[#1e1e1e]"
              >
                <span
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-xl",
                    stat.tone
                  )}
                >
                  <stat.icon className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-medium tracking-wide text-[#979797] uppercase">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-bold text-[#000000] dark:text-white">
                    {stat.value}
                  </p>
                  <p className="truncate text-xs text-[#979797]">
                    {stat.hint}
                  </p>
                </div>
                <ArrowRight
                  className="size-4 shrink-0 text-[#979797] transition-transform group-hover:translate-x-0.5 group-hover:text-[#b7555a]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>

          <section className="rounded-3xl border border-[#d9d9d9] bg-white p-5 shadow-xs sm:p-6 dark:border-white/15 dark:bg-[#1e1e1e]">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                  <CalendarDays className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <h2 className="text-base font-bold tracking-tight text-[#000000] dark:text-white">
                    Monthly Booking Statistics
                  </h2>
                  <p className="text-xs text-[#979797]">
                    Bookings created over the last 6 months.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] px-3.5 py-2 text-right dark:border-white/10 dark:bg-[#0d0d0d]">
                <p className="text-[10px] font-semibold tracking-wider text-[#979797] uppercase">
                  Last 6 months
                </p>
                <p className="text-lg font-bold text-[#000000] dark:text-white">
                  {formatNumber(data.lastSixMonthsBookings)}{" "}
                  <span className="text-xs font-medium text-[#979797]">
                    {data.lastSixMonthsBookings === 1
                      ? "booking"
                      : "bookings"}
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-6 grid h-64 grid-cols-6 items-end gap-2 sm:gap-4">
              {data.monthlyBookings.map((month) => {
                const heightPercent =
                  month.bookings === 0
                    ? 0
                    : Math.max(
                        10,
                        Math.round(
                          (month.bookings / maxMonthlyBookings) * 100
                        )
                      )

                return (
                  <div
                    key={month.key}
                    className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                    title={`${month.fullLabel}: ${month.bookings} ${
                      month.bookings === 1 ? "booking" : "bookings"
                    }, ${formatCurrency(month.revenue)} revenue`}
                  >
                    <span className="text-xs font-semibold text-[#000000] dark:text-white">
                      {month.bookings}
                    </span>
                    <div className="flex w-full flex-1 items-end justify-center">
                      {month.bookings > 0 ? (
                        <div
                          className="w-full max-w-12 rounded-t-xl bg-gradient-to-t from-[#b7555a] to-[#ff8a65]"
                          style={{ height: `${heightPercent}%` }}
                        />
                      ) : (
                        <div className="h-1 w-full max-w-12 rounded-full bg-[#d9d9d9] dark:bg-white/10" />
                      )}
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-medium text-[#000000] dark:text-white">
                        {month.label}
                      </p>
                      <p className="text-[10px] text-[#979797]">
                        {month.revenue > 0
                          ? formatCurrency(month.revenue)
                          : "—"}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
