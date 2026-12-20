import type { Metadata } from "next"

import { AllRentals } from "@/components/dashboard/admin/rentals/all-rentals"

export const metadata: Metadata = {
  title: "All Rentals | Admin Dashboard",
  description:
    "View every rental on the marketplace with customer, owner, rental, and payment status details.",
}

export default function AllRentalsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-4 p-4 sm:p-5 lg:p-6">
      <div className="space-y-1">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Admin Control
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          All Rentals
        </h1>
        <p className="text-sm text-[#979797]">
          Monitor every rental across the marketplace — customers, owners,
          rental periods, totals, and payment status.
        </p>
      </div>

      <AllRentals />
    </div>
  )
}
