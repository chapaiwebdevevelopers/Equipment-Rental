

import Link from "next/link"
import {
  ArrowLeft,
  Boxes,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  FileText,
  Layers,
  MapPin,
  ShieldCheck,
  Tag,
  Wrench,
} from "lucide-react"

import { EquipmentBooking } from "@/components/equipments/equipment-booking"
import { FavoriteButton } from "@/components/equipments/favorite-button"
import { buttonVariants } from "@/components/ui/button"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { getEquipmentAvailability } from "@/lib/equipment-display"
import { cn } from "@/lib/utils"
import type { EquipmentItem } from "@/type"
import { useSession } from "@/lib/auth-client"

function formatDate(value?: string | null): string {
  if (!value) return "Not available"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "Not available"

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  })
}

export function EquipmentDetails({ equipment }: { equipment: EquipmentItem }) {
  const availability = getEquipmentAvailability(equipment)
  const validImage = Boolean(
    equipment.imageUrl && isValidHttpUrl(equipment.imageUrl)
  )


  return (
    <div className="relative py-10 md:py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-72 max-w-4xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-50 dark:opacity-25"
      />

      <div className="relative z-10 space-y-6">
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

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left column */}
          <div className="space-y-6 lg:col-span-8">
            <div className="overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#f5f5f5] dark:bg-[#0d0d0d]">
                {validImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={equipment.imageUrl}
                    alt={equipment.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-2 text-[#979797]">
                    <Wrench className="size-10" aria-hidden="true" />
                    <span className="text-sm">No image available</span>
                  </div>
                )}

                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0d0d0d]/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                  <Layers className="size-3.5" aria-hidden="true" />
                  {equipment.category}
                </span>

                <span
                  className={cn(
                    "absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-sm",
                    availability.badgeClass
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      availability.dotClass
                    )}
                  />
                  {availability.label}
                </span>
              </div>

              <div className="space-y-4 p-6">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                    <span
                      aria-hidden="true"
                      className="size-2 rounded-full bg-[#ffb700]"
                    />
                    Equipment Details
                  </span>
                  <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
                    {equipment.name}
                  </h1>
                  <p className="flex items-center gap-1.5 text-sm text-[#979797]">
                    <MapPin
                      className="size-4 shrink-0 text-[#b7555a]"
                      aria-hidden="true"
                    />
                    {equipment.location || "Location not specified"}
                  </p>
                </div>
              </div>
            </div>

            {equipment.description && (
              <div className="space-y-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
                <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                    <FileText className="size-4" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                    Description
                  </h2>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-line text-[#000000]/85 dark:text-white/85">
                  {equipment.description}
                </p>
              </div>
            )}

            {equipment.termsAndConditions && (
              <div className="space-y-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
                <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
                    <ShieldCheck className="size-4" aria-hidden="true" />
                  </span>
                  <h2 className="text-base font-semibold text-[#000000] dark:text-white">
                    Rental Terms &amp; Conditions
                  </h2>
                </div>
                <p className="text-sm leading-relaxed whitespace-pre-line text-[#000000]/85 dark:text-white/85">
                  {equipment.termsAndConditions}
                </p>
              </div>
            )}
          </div>

          {/* Right summary column */}
          <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            <div className="space-y-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
              <div className="space-y-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[#ffb700]"
                  />
                  Rental Summary
                </span>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-3xl font-bold text-[#b7555a]">
                    ${equipment.rentalPrice.toFixed(2)}
                  </span>
                  <span className="text-sm font-medium text-[#979797]">
                    / {equipment.rentalType}
                  </span>
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
                    availability.badgeClass
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1.5 rounded-full",
                      availability.dotClass
                    )}
                  />
                  {availability.label}
                </span>
              </div>

              <FavoriteButton
                equipmentId={equipment.id || equipment._id || ""}
              />

              <dl className="space-y-3 text-sm">
                <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <Layers
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                      Category
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#000000] dark:text-white">
                      {equipment.category}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <DollarSign
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                      Rental Type
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#000000] dark:text-white">
                      {equipment.rentalType}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <Boxes
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                      Available Quantity
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#000000] dark:text-white">
                      {equipment.availableQuantity}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                      Condition
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#000000] dark:text-white">
                      {equipment.condition}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <Tag
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                      Brand &amp; Model
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#000000] dark:text-white">
                      {[equipment.brand, equipment.model]
                        .filter(Boolean)
                        .join(" • ") || "—"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <MapPin
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                      Location
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#000000] dark:text-white">
                      {equipment.location || "Location not specified"}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
                  <CalendarDays
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
                      Listed On
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#000000] dark:text-white">
                      {formatDate(equipment.createdAt)}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <EquipmentBooking equipment={equipment} />
          </div>
        </div>
      </div>
    </div>
  )
}
