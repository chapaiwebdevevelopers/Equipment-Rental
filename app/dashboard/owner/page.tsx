import type { Metadata } from "next"
import Link from "next/link"
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { requireRole } from "@/lib/actions/roles"
import { db } from "@/lib/db"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Owner Dashboard | Equipment Rental",
  description:
    "Overview of your listed equipment, completed rentals, total earnings, and monthly earnings.",
}

const EQUIPMENT_COLLECTION = "equipments"
const BOOKINGS_COLLECTION = "bookings"
const PAYMENTS_COLLECTION = "payments"

type EarningsSummaryRow = {
  totalEarnings: number
  paidPayments: number
}

type MonthlyEarningsAggregationRow = {
  _id: string
  earnings: number
  payments: number
}

type MonthlyEarningStat = {
  key: string
  label: string
  fullLabel: string
  earnings: number
  payments: number
}

type OwnerDashboardData = {
  totalEquipment: number
  completedRentals: number
  totalEarnings: number
  paidPayments: number
  thisMonthEarnings: number
  thisMonthPayments: number
  monthlyEarnings: MonthlyEarningStat[]
  lastSixMonthsEarnings: number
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

async function getOwnerDashboardData(
  ownerId: string
): Promise<OwnerDashboardData> {
  const [
    totalEquipment,
    completedRentals,
    earningsRows,
    monthlyRows,
  ] = await Promise.all([
    db
      .collection(EQUIPMENT_COLLECTION)
      .countDocuments({ ownerId }),
    db.collection(BOOKINGS_COLLECTION).countDocuments({
      ownerId,
      status: /^completed$/i,
    }),
    db
      .collection(PAYMENTS_COLLECTION)
      .aggregate<EarningsSummaryRow>([
        {
          $match: {
            ownerId,
            status: /^paid$/i,
          },
        },
        {
          $group: {
            _id: null,
            totalEarnings: {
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
      .aggregate<MonthlyEarningsAggregationRow>([
        {
          $match: {
            ownerId,
            status: /^paid$/i,
          },
        },
        {
          $addFields: {
            earningDate: {
              $convert: {
                input: { $ifNull: ["$paidAt", "$createdAt"] },
                to: "date",
                onError: null,
                onNull: null,
              },
            },
          },
        },
        { $match: { earningDate: { $ne: null } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: "$earningDate",
              },
            },
            earnings: {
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
  const monthlyEarnings = Array.from({ length: 6 }, (_, index) => {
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
      earnings: Number(row?.earnings ?? 0),
      payments: Number(row?.payments ?? 0),
    }
  })

  const earningsSummary = earningsRows[0]
  const currentMonth = monthlyEarnings[monthlyEarnings.length - 1]

  return {
    totalEquipment: Number(totalEquipment),
    completedRentals: Number(completedRentals),
    totalEarnings: Number(earningsSummary?.totalEarnings ?? 0),
    paidPayments: Number(earningsSummary?.paidPayments ?? 0),
    thisMonthEarnings: Number(currentMonth?.earnings ?? 0),
    thisMonthPayments: Number(currentMonth?.payments ?? 0),
    monthlyEarnings,
    lastSixMonthsEarnings: monthlyEarnings.reduce(
      (sum, month) => sum + month.earnings,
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

export default async function OwnerDashboard() {
  const session = await requireRole("owner")
  const ownerId = String(session.user.id)

  let data: OwnerDashboardData | null = null
  let errorMessage: string | null = null

  try {
    data = await getOwnerDashboardData(ownerId)
  } catch (error) {
    console.error("Failed to load owner dashboard data:", error)
    errorMessage =
      error instanceof Error
        ? error.message
        : "Unable to load dashboard statistics."
  }

  const stats: StatCardConfig[] = data
    ? [
        {
          label: "Total Listed Equipment",
          value: formatNumber(data.totalEquipment),
          hint: "Equipment in your inventory",
          href: "/dashboard/owner/myequipment",
          icon: Wrench,
          tone: "bg-[#b7555a]/10 text-[#b7555a]",
        },
        {
          label: "Completed Rentals",
          value: formatNumber(data.completedRentals),
          hint: "Your bookings marked completed",
          href: "/dashboard/owner/myequipmentrental",
          icon: CheckCircle2,
          tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        },
        {
          label: "Total Earnings",
          value: formatCurrency(data.totalEarnings),
          hint: `${formatNumber(data.paidPayments)} paid ${
            data.paidPayments === 1 ? "payment" : "payments"
          }`,
          href: "/dashboard/owner/myequipmentrental",
          icon: CircleDollarSign,
          tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        },
        {
          label: "This Month's Earnings",
          value: formatCurrency(data.thisMonthEarnings),
          hint: `${formatNumber(data.thisMonthPayments)} paid ${
            data.thisMonthPayments === 1 ? "payment" : "payments"
          } this month`,
          href: "/dashboard/owner/myequipmentrental",
          icon: CalendarDays,
          tone: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
        },
      ]
    : []

  const maxMonthlyEarnings = Math.max(
    ...(data?.monthlyEarnings.map((month) => month.earnings) ?? [0]),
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
          Owner Control
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          Dashboard
        </h1>
        <p className="text-sm text-[#979797]">
          Overview of your listed equipment, completed rentals, and earnings.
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
                  <CircleDollarSign className="size-5" aria-hidden="true" />
                </span>
                <div className="space-y-0.5">
                  <h2 className="text-base font-bold tracking-tight text-[#000000] dark:text-white">
                    Monthly Earnings
                  </h2>
                  <p className="text-xs text-[#979797]">
                    Paid earnings over the last 6 months.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] px-3.5 py-2 text-right dark:border-white/10 dark:bg-[#0d0d0d]">
                <p className="text-[10px] font-semibold tracking-wider text-[#979797] uppercase">
                  Last 6 months
                </p>
                <p className="text-lg font-bold text-[#000000] dark:text-white">
                  {formatCurrency(data.lastSixMonthsEarnings)}
                </p>
              </div>
            </div>

            <div className="mt-6 grid h-64 grid-cols-6 items-end gap-2 sm:gap-4">
              {data.monthlyEarnings.map((month) => {
                const heightPercent =
                  month.earnings === 0
                    ? 0
                    : Math.max(
                        10,
                        Math.round(
                          (month.earnings / maxMonthlyEarnings) * 100
                        )
                      )

                return (
                  <div
                    key={month.key}
                    className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                    title={`${month.fullLabel}: ${formatCurrency(
                      month.earnings
                    )} from ${month.payments} paid ${
                      month.payments === 1 ? "payment" : "payments"
                    }`}
                  >
                    <span className="text-[11px] font-semibold text-[#000000] sm:text-xs dark:text-white">
                      {formatCompactCurrency(month.earnings)}
                    </span>
                    <div className="flex w-full flex-1 items-end justify-center">
                      {month.earnings > 0 ? (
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
