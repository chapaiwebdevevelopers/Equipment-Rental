import type { Metadata } from "next"
import Link from "next/link"
import { AlertCircle, ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

import { EquipmentDetails } from "@/components/equipments/equipment-details"
import { buttonVariants } from "@/components/ui/button"
import { requireAuth } from "@/lib/actions/roles"
import { getMethodApi } from "@/lib/api/equipment"
import { cn } from "@/lib/utils"
import type { EquipmentItem } from "@/type"

interface EquipmentDetailsPageProps {
  params: Promise<{ id: string }>
}

async function getEquipment(id: string): Promise<EquipmentItem> {
  const equipment = await getMethodApi<EquipmentItem>(
    `equipments/${encodeURIComponent(id)}`
  )

  return {
    ...equipment,
    id: equipment.id || equipment._id || id,
    rentalPrice: Number(equipment.rentalPrice ?? 0),
    availableQuantity: Number(equipment.availableQuantity ?? 0),
  }
}

export async function generateMetadata({
  params,
}: EquipmentDetailsPageProps): Promise<Metadata> {
  try {
    const { id } = await params
    const equipment = await getEquipment(id)

    return {
      title: `${equipment.name} | Equipment Rental`,
      description:
        equipment.description?.slice(0, 160) ||
        `Rent ${equipment.name} in ${equipment.location}.`,
    }
  } catch {
    return {
      title: "Equipment Details | Equipment Rental",
      description: "View approved equipment details and rental information.",
    }
  }
}

export default async function EquipmentDetailsPage({
  params,
}: EquipmentDetailsPageProps) {
  const { id } = await params

  await requireAuth(`/equipments/${encodeURIComponent(id)}`)

  let equipment: EquipmentItem
  try {
    equipment = await getEquipment(id)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load equipment."

    if (/not found|invalid equipment id/i.test(message)) {
      notFound()
    }

    return (
      <div className="space-y-4 py-10">
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>Unable to load equipment details: {message}</span>
        </div>

        <Link
          href="/equipments"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
          )}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to All Equipment
        </Link>
      </div>
    )
  }

  return <EquipmentDetails equipment={equipment} />
}
