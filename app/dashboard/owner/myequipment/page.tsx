import type { Metadata } from "next";
import Link from "next/link";
import { PlusCircle } from "lucide-react";

import { EquipmentsTable } from "@/components/dashboard/owner/equipments/equipments-table";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Equipments | Owner Dashboard",
  description:
    "View, update, and manage all equipment listings in your owner inventory.",
};

export default function EquipmentsPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Owner Inventory
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
            My Equipments
          </h1>
          <p className="text-sm text-[#979797]">
            Manage pricing, availability, status, and details for your listed
            equipment.
          </p>
        </div>

        <Link
          href="/dashboard/owner/addequipment"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 rounded-full bg-[#b7555a] px-6 text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:bg-[#b7555a]/90"
          )}
        >
          <PlusCircle className="size-4" aria-hidden="true" />
          Add Equipment
        </Link>
      </div>

      <EquipmentsTable />
    </div>
  );
}
