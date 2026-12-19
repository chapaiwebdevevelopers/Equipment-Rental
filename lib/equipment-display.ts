import type { EquipmentItem } from "@/type"

export interface EquipmentAvailabilityDisplay {
  label: string
  badgeClass: string
  dotClass: string
}

export function getEquipmentAvailability(
  item: Pick<EquipmentItem, "status" | "availableQuantity">
): EquipmentAvailabilityDisplay {
  if (item.status === "Rented") {
    return {
      label: "Rented",
      badgeClass:
        "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
      dotClass: "bg-sky-500",
    }
  }

  if (item.status === "Maintenance") {
    return {
      label: "Maintenance",
      badgeClass:
        "border-[#979797]/40 bg-[#979797]/15 text-[#000000] dark:text-white/80",
      dotClass: "bg-[#979797]",
    }
  }

  if (item.availableQuantity > 0) {
    return {
      label: "Available",
      badgeClass:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
      dotClass: "bg-emerald-500",
    }
  }

  return {
    label: "Unavailable",
    badgeClass:
      "border-[#b7555a]/40 bg-[#b7555a]/10 text-[#b7555a] dark:text-[#ff9aa0]",
    dotClass: "bg-[#b7555a]",
  }
}
