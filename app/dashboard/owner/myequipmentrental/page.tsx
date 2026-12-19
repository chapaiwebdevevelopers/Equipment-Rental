import type { Metadata } from "next"

import { OwnerEquipmentRentals } from "@/components/dashboard/owner/rentals/owner-equipment-rentals"

export const metadata: Metadata = {
  title: "My Equipment Rentals | Owner Dashboard",
  description:
    "View all rental details and booking requests for your listed equipment.",
}

export default function MyEquipmentRental() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Owner Rentals
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          My Equipment Rentals
        </h1>
        <p className="text-sm text-[#979797]">
          Track all rental requests, periods, customers, and totals for your
          listed equipment.
        </p>
      </div>

      <OwnerEquipmentRentals />
    </div>
  )
}
