import type { Metadata } from "next"
import { Building2 } from "lucide-react"

import { OwnerProfileForm } from "@/components/dashboard/owner/profile/owner-profile-form"

export const metadata: Metadata = {
  title: "Owner Profile | Owner Dashboard",
  description:
    "Manage your personal profile, contact details, and company information.",
}

export default function OwnerProfilePage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Owner Account
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
            Owner Profile
          </h1>
          <p className="text-sm text-[#979797]">
            Update your personal details, profile photo, and company information
            used across your rental listings.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d9d9d9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#000000] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white">
          <Building2 className="size-3.5 text-[#b7555a]" aria-hidden="true" />
          Company Profile
        </span>
      </div>

      <OwnerProfileForm />
    </div>
  )
}
