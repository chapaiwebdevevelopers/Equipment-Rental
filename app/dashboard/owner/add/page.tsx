import type { Metadata } from "next";
import { AddEquipmentForm } from "@/components/dashboard/owner/equipments/add-equipment-form";
export const metadata: Metadata = {
  title: "Add Equipment | Owner Dashboard",
  description:
    "List new tools, machinery, or gear for daily, weekly, or monthly rental.",
};

export default function AddEquipmentPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Owner Inventory
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          Add New Equipment
        </h1>
        <p className="text-sm text-[#979797]">
          Fill in the equipment details, pricing, stock, photo, and rental terms
          to publish your listing.
        </p>
      </div>

      <AddEquipmentForm />
    </div>
  );
}
