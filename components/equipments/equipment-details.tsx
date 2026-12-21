import type { ReactNode } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Boxes,
  Building2,
  CalendarDays,
  CheckCircle2,
  DollarSign,
  FileText,
  Globe,
  Layers,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Tag,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { EquipmentBooking } from "@/components/equipments/equipment-booking"
import { FavoriteButton } from "@/components/equipments/favorite-button"
import { buttonVariants } from "@/components/ui/button"
import { isValidHttpUrl } from "@/lib/auth/validation"
import { getEquipmentAvailability } from "@/lib/equipment-display"
import { cn } from "@/lib/utils"
import type { EquipmentItem } from "@/type"

export type OwnerCompanyInfo = {
  name?: string | null
  businessName?: string | null
  phone?: string | null
  address?: string | null
  bio?: string | null
  companyName?: string | null
  companyEmail?: string | null
  companyPhone?: string | null
  companyWebsite?: string | null
  companyAddress?: string | null
  companyDescription?: string | null
}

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

function CompanyInfoItem({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-3 dark:border-white/10 dark:bg-[#0d0d0d]">
      <Icon
        className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <dt className="text-[11px] font-semibold tracking-wider text-[#979797] uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 font-medium break-words text-[#000000] dark:text-white">
          {children}
        </dd>
      </div>
    </div>
  )
}

function SummaryHighlight({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="rounded-2xl border border-[#d9d9d9]/80 bg-[#fafafa] p-4 transition-colors hover:border-[#b7555a]/40 dark:border-white/10 dark:bg-[#0d0d0d] dark:hover:border-[#b7555a]/50">
      <span className="flex size-9 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
        <Icon className="size-4" aria-hidden="true" />
      </span>
      <dt className="mt-3 text-[10px] font-semibold tracking-wider text-[#979797] uppercase">
        {label}
      </dt>
      <dd className="mt-0.5 text-base font-semibold break-words text-[#000000] dark:text-white">
        {children}
      </dd>
    </div>
  )
}

function SummaryInfo({
  icon: Icon,
  label,
  children,
}: {
  icon: LucideIcon
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#b7555a]/10 text-[#b7555a]">
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-[10px] font-semibold tracking-wider text-[#979797] uppercase">
          {label}
        </dt>
        <dd className="mt-0.5 text-sm font-medium break-words text-[#000000] dark:text-white">
          {children}
        </dd>
      </div>
    </div>
  )
}

function OwnerCompanyCard({
  ownerName,
  companyName,
  companyDescription,
  companyEmail,
  companyPhone,
  companyWebsite,
  hasValidWebsite,
  companyAddress,
}: {
  ownerName: string
  companyName: string
  companyDescription: string
  companyEmail: string
  companyPhone: string
  companyWebsite: string
  hasValidWebsite: boolean
  companyAddress: string
}) {
  return (
    <div className="space-y-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
      <div className="flex items-center gap-2 border-b border-[#d9d9d9]/70 pb-4 dark:border-white/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-[#b7555a]">
          <Building2 className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <span className="block text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            Company Information
          </span>
          <h2 className="truncate text-base font-semibold text-[#000000] dark:text-white">
            {companyName || "Owner Company"}
          </h2>
        </div>
      </div>

      {ownerName && (
        <p className="text-xs text-[#979797]">
          Listed by{" "}
          <span className="font-medium text-[#000000] dark:text-white">
            {ownerName}
          </span>
        </p>
      )}

      {companyDescription && (
        <p className="text-sm leading-relaxed whitespace-pre-line text-[#000000]/85 dark:text-white/85">
          {companyDescription}
        </p>
      )}

      {(companyEmail || companyPhone || companyWebsite || companyAddress) && (
        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          {companyEmail && (
            <CompanyInfoItem icon={Mail} label="Company Email">
              <a
                href={`mailto:${companyEmail}`}
                className="break-all transition-colors hover:text-[#b7555a]"
              >
                {companyEmail}
              </a>
            </CompanyInfoItem>
          )}

          {companyPhone && (
            <CompanyInfoItem icon={Phone} label="Company Phone">
              <a
                href={`tel:${companyPhone}`}
                className="break-words transition-colors hover:text-[#b7555a]"
              >
                {companyPhone}
              </a>
            </CompanyInfoItem>
          )}

          {companyWebsite && (
            <CompanyInfoItem icon={Globe} label="Company Website">
              {hasValidWebsite ? (
                <a
                  href={companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all transition-colors hover:text-[#b7555a]"
                >
                  {companyWebsite}
                </a>
              ) : (
                <span className="break-all">{companyWebsite}</span>
              )}
            </CompanyInfoItem>
          )}

          {companyAddress && (
            <CompanyInfoItem icon={MapPin} label="Company Address">
              {companyAddress}
            </CompanyInfoItem>
          )}
        </dl>
      )}
    </div>
  )
}

export function EquipmentDetails({
  equipment,
  owner = null,
}: {
  equipment: EquipmentItem
  owner?: OwnerCompanyInfo | null
}) {
  const availability = getEquipmentAvailability(equipment)
  const validImage = Boolean(
    equipment.imageUrl && isValidHttpUrl(equipment.imageUrl)
  )

  const ownerName = owner?.name?.trim() || ""
  const companyName =
    owner?.companyName?.trim() || owner?.businessName?.trim() || ""
  const companyDescription =
    owner?.companyDescription?.trim() ||
    (companyName ? owner?.bio?.trim() || "" : "")
  const companyEmail = owner?.companyEmail?.trim() || ""
  const companyPhone =
    owner?.companyPhone?.trim() ||
    (companyName ? owner?.phone?.trim() || "" : "")
  const companyAddress =
    owner?.companyAddress?.trim() ||
    (companyName ? owner?.address?.trim() || "" : "")
  const companyWebsite = owner?.companyWebsite?.trim() || ""
  const hasValidWebsite = Boolean(
    companyWebsite && isValidHttpUrl(companyWebsite)
  )
  const hasCompanyInfo = Boolean(
    companyName ||
      companyEmail ||
      companyPhone ||
      companyWebsite ||
      companyAddress ||
      owner?.companyDescription?.trim()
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
          {/* Main content column */}
          <div className="space-y-6 lg:order-1 lg:col-span-8">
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

            {hasCompanyInfo && (
              <OwnerCompanyCard
                ownerName={ownerName}
                companyName={companyName}
                companyDescription={companyDescription}
                companyEmail={companyEmail}
                companyPhone={companyPhone}
                companyWebsite={companyWebsite}
                hasValidWebsite={hasValidWebsite}
                companyAddress={companyAddress}
              />
            )}
          </div>

          {/* Booking and summary column */}
          <div className="space-y-6 lg:order-2 lg:col-span-4">
            <EquipmentBooking equipment={equipment} />

            <div className="overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
              <div className="relative overflow-hidden border-b border-[#d9d9d9]/70 bg-gradient-to-br from-[#b7555a]/10 via-[#fff8f6] to-[#ffb700]/15 p-5 dark:border-white/10 dark:from-[#b7555a]/20 dark:via-[#1e1e1e] dark:to-[#ffb700]/10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-[#b7555a]/10 blur-3xl dark:bg-[#b7555a]/20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-20 left-1/3 size-40 rounded-full bg-[#ffb700]/15 blur-3xl"
                />

                <div className="relative space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                      <span
                        aria-hidden="true"
                        className="size-2 rounded-full bg-[#ffb700]"
                      />
                      Rental Summary
                    </span>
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

                  <div className="flex flex-wrap items-baseline gap-1.5">
                    <span className="text-3xl font-bold tracking-tight text-[#000000] dark:text-white">
                      ${equipment.rentalPrice.toFixed(2)}
                    </span>
                    <span className="text-sm font-medium text-[#979797]">
                      / {equipment.rentalType}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[#979797]">
                    Key rental details for this equipment at a glance.
                  </p>

                  <FavoriteButton
                    equipmentId={equipment.id || equipment._id || ""}
                  />
                </div>
              </div>

              <div className="p-5">
                <dl className="grid grid-cols-2 gap-2.5">
                  <SummaryHighlight icon={Layers} label="Category">
                    {equipment.category}
                  </SummaryHighlight>

                  <SummaryHighlight icon={DollarSign} label="Rental Type">
                    {equipment.rentalType}
                  </SummaryHighlight>

                  <SummaryHighlight icon={Boxes} label="Available Quantity">
                    {equipment.availableQuantity}
                  </SummaryHighlight>

                  <SummaryHighlight icon={CheckCircle2} label="Condition">
                    {equipment.condition}
                  </SummaryHighlight>
                </dl>
              </div>

              <dl className="space-y-3 border-t border-[#d9d9d9]/70 bg-[#fafafa] px-5 py-4 dark:border-white/10 dark:bg-[#0d0d0d]">
                <SummaryInfo icon={Tag} label="Brand & Model">
                  {[equipment.brand, equipment.model]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </SummaryInfo>

                <SummaryInfo icon={MapPin} label="Location">
                  {equipment.location || "Location not specified"}
                </SummaryInfo>

                <SummaryInfo icon={CalendarDays} label="Listed On">
                  {formatDate(equipment.createdAt)}
                </SummaryInfo>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
