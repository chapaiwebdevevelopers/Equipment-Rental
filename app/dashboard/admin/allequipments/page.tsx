import type { Metadata } from "next"

import { AllEquipmentsTable } from "@/components/dashboard/admin/all-equipments-table"

export const metadata: Metadata = {
  title: "All Equipments | Admin Dashboard",
  description:
    "View every equipment listing from all owners and update their statuses.",
}

export default function AllEquipmentsPage() {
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
          All Equipments
        </h1>
        <p className="text-sm text-[#979797]">
          View every equipment listing from all owners and update their status.
        </p>
      </div>

      <AllEquipmentsTable />
    </div>
  )
}
