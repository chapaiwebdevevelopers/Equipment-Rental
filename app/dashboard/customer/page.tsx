import type { Metadata } from "next"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  CreditCard,
  Heart,
  PackageCheck,
  type LucideIcon,
} from "lucide-react"

import { requireRole } from "@/lib/actions/roles"
import { db } from "@/lib/db"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Customer Dashboard | Equipment Rental",
  description:
    "Overview of your bookings, active rentals, completed rentals, spending, and favorites.",
}

const BOOKINGS_COLLECTION = "bookings"
const PAYMENTS_COLLECTION = "payments"
const FAVORITES_COLLECTION = "favorites"

const ACTIVE_RENTAL_STATUSES = [
  /^confirmed$/i,
  /^ready_for_pickup$/i,
  /^delivered$/i,
  /^active$/i,
  /^return_requested$/i,
]

type SpendingSummaryRow = {
  totalSpent: number
  paidPayments: number
}

type MonthlySpendingAggregationRow = {
  _id: string
  spending: number
  payments: number
}

type MonthlySpendingStat = {
  key: string
  label: string
  fullLabel: string
  spending: number
  payments: number
}

type CustomerDashboardData = {
  totalBookings: number
  activeRentals: number
  completedRentals: number
  totalSpent: number
  paidPayments: number
  thisMonthSpending: number
  thisMonthPayments: number
  savedFavorites: number
  monthlySpending: MonthlySpendingStat[]
  lastSixMonthsSpending: number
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

function formatCompactCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value)
}

async function getCustomerDashboardData(
  customerId: string
): Promise<CustomerDashboardData> {
  const [
    totalBookings,
    activeRentals,
    completedRentals,
    savedFavorites,
    spendingRows,
    monthlyRows,
  ] = await Promise.all([
    db.collection(BOOKINGS_COLLECTION).countDocuments({ customerId }),
    db.collection(BOOKINGS_COLLECTION).countDocuments({
      customerId,
      status: { $in: ACTIVE_RENTAL_STATUSES },
    }),
    db.collection(BOOKINGS_COLLECTION).countDocuments({
      customerId,
      status: /^completed$/i,
    }),
    db.collection(FAVORITES_COLLECTION).countDocuments({ userId: customerId }),
    db
      .collection(PAYMENTS_COLLECTION)
      .aggregate<SpendingSummaryRow>([
        {
          $match: {
            customerId,
            status: /^paid$/i,
          },
        },
        {
          $group: {
            _id: null,
            totalSpent: {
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
      .collection(PAYMENTS_COLLECTION)
      .aggregate<MonthlySpendingAggregationRow>([
        {
          $match: {
            customerId,
            status: /^paid$/i,
          },
        },
        {
          $addFields: {
            spendingDate: {
              $convert: {
                input: { $ifNull: ["$paidAt", "$createdAt"] },
                to: "date",
                onError: null,
                onNull: null,
              },
            },
          },
        },
        { $match: { spendingDate: { $ne: null } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$spendingDate",
              },
            },
            spending: {
              $sum: {
                $convert: {
                  input: "$amount",
                  to: "double",
                  onError: 0,
                  onNull: 0,
                },
              },
            },
            payments: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
  ])

  const now = new Date()
  const monthlySpending = Array.from({ length: 6 }, (_, index) => {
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
      spending: Number(row?.spending ?? 0),
      payments: Number(row?.payments ?? 0),
    }
  })

  const spendingSummary = spendingRows[0]
  const currentMonth = monthlySpending[monthlySpending.length - 1]

  return {
    totalBookings: Number(totalBookings),
    activeRentals: Number(activeRentals),
    completedRentals: Number(completedRentals),
    totalSpent: Number(spendingSummary?.totalSpent ?? 0),
    paidPayments: Number(spendingSummary?.paidPayments ?? 0),
    thisMonthSpending: Number(currentMonth?.spending ?? 0),
    thisMonthPayments: Number(currentMonth?.payments ?? 0),
    savedFavorites: Number(savedFavorites),
    monthlySpending,
    lastSixMonthsSpending: monthlySpending.reduce(
      (sum, month) => sum + month.spending,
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

export default async function CustomerDashboard() {
  const session = await requireRole("customer")
  const customerId = String(session.user.id)

  let data: CustomerDashboardData | null = null
  let errorMessage: string | null = null

  try {
    data = await getCustomerDashboardData(customerId)
  } catch (error) {
    console.error("Failed to load customer dashboard data:", error)
    errorMessage =
      error instanceof Error
        ? error.message
        : "Unable to load dashboard statistics."
  }

  const stats: StatCardConfig[] = data
    ? [
        {
          label: "Total Bookings",
          value: formatNumber(data.totalBookings),
          hint: "All your rental bookings",
          href: "/dashboard/customer/myrentals",
          icon: PackageCheck,
          tone: "bg-[#b7555a]/10 text-[#b7555a]",
        },
        {
          label: "Active Rentals",
          value: formatNumber(data.activeRentals),
          hint: "Confirmed, pickup, or active",
          href: "/dashboard/customer/myrentals",
          icon: CalendarDays,
          tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
        },
        {
          label: "Completed Rentals",
          value: formatNumber(data.completedRentals),
          hint: "Bookings marked completed",
          href: "/dashboard/customer/myrentals",
          icon: CheckCircle2,
          tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        },
        {
          label: "Total Spent",
          value: formatCurrency(data.totalSpent),
          hint: `${formatNumber(data.paidPayments)} paid ${
            data.paidPayments === 1 ? "payment" : "payments"
          }`,
          href: "/dashboard/customer/myrentals",
          icon: CircleDollarSign,
          tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        },
        {
          label: "This Month's Spending",
          value: formatCurrency(data.thisMonthSpending),
          hint: `${formatNumber(data.thisMonthPayments)} paid ${
            data.thisMonthPayments === 1 ? "payment" : "payments"
          } this month`,
          href: "/dashboard/customer/myrentals",
          icon: CreditCard,
          tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
        },
        {
          label: "Saved Favorites",
          value: formatNumber(data.savedFavorites),
          hint: "Equipment you saved",
          href: "/dashboard/customer/favorites",
          icon: Heart,
          tone: "bg-[#b7555a]/10 text-[#b7555a]",
        },
      ]
    : []

  const maxMonthlySpending = Math.max(
    ...(data?.monthlySpending.map((month) => month.spending) ?? [0]),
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
          Customer Overview
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          Dashboard
        </h1>
        <p className="text-sm text-[#979797]">
          Summary of your bookings, active rentals, completed rentals,
          spending, and saved equipment.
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
                  <p className="text-2xl font-bold break-words text-[#000000] dark:text-white">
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
                  <CreditCard className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <h2 className="text-base font-bold tracking-tight text-[#000000] dark:text-white">
                    Monthly Spending
                  </h2>
                  <p className="text-xs text-[#979797]">
                    Paid spending over the last 6 months.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] px-3.5 py-2 text-right dark:border-white/10 dark:bg-[#0d0d0d]">
                <p className="text-[10px] font-semibold tracking-wider text-[#979797] uppercase">
                  Last 6 months
                </p>
                <p className="text-lg font-bold text-[#000000] dark:text-white">
                  {formatCurrency(data.lastSixMonthsSpending)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid h-64 grid-cols-6 items-end gap-2 sm:gap-4">
              {data.monthlySpending.map((month) => {
                const heightPercent =
                  month.spending === 0
                    ? 0
                    : Math.max(
                        10,
                        Math.round(
                          (month.spending / maxMonthlySpending) * 100
                        )
                      )

                return (
                  <div
                    key={month.key}
                    className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                    title={`${month.fullLabel}: ${formatCurrency(
                      month.spending
                    )} from ${month.payments} paid ${
                      month.payments === 1 ? "payment" : "payments"
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-[#000000] sm:text-xs dark:text-white">
                      {formatCompactCurrency(month.spending)}
                    </span>
                    <div className="flex w-full flex-1 items-end justify-center">
                      {month.spending > 0 ? (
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
                        {month.payments > 0
                          ? `${month.payments} ${
                              month.payments === 1 ? "payment" : "payments"
                            }`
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
