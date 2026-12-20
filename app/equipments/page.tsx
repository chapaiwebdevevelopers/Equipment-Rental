import type { Metadata } from "next"
import { ShieldCheck } from "lucide-react"

import { EquipmentCatalog } from "@/components/equipments/equipment-catalog"
import { EQUIPMENT_CATEGORIES } from "@/const/features"

export const metadata: Metadata = {
  title: "All Equipment | Equipment Rental",
  description:
    "Browse all approved rental equipment. Search, filter, and sort tools, machinery, cameras, and event gear.",
}

type AllEquipmentPageProps = {
  searchParams: Promise<{
    category?: string | string[]
  }>
}

export default async function AllEquipmentPage({
  searchParams,
}: AllEquipmentPageProps) {
  const categoryParam = (await searchParams).category
  const initialCategory =
    typeof categoryParam === "string"
      ? (EQUIPMENT_CATEGORIES.find(
          (category) => category === categoryParam
        ) ?? "")
      : ""

  return (
    <div className="relative py-10 md:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-4xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-50 dark:opacity-25"
      />

      <div className="relative z-10 space-y-8">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Public Catalog
          </span>
          <h1 className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white">
            All Equipment
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#979797] sm:text-base">
            Browse approved equipment available for rent. Search by equipment
            name or location, filter by category, rental type, price range, and
            availability, then sort to find the right gear.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d9d9d9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#666666] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-[#a3a3a3]">
            <ShieldCheck
              className="size-3.5 text-[#b7555a]"
              aria-hidden="true"
            />
            Verified owner listings
          </div>
        </div>

        <EquipmentCatalog initialCategory={initialCategory} />
      </div>
    </div>
  )
}
