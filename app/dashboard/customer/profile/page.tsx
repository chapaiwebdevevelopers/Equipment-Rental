import type { Metadata } from "next"
import { User } from "lucide-react"

import { CustomerProfile } from "@/components/dashboard/customer/profile/customer-profile"

export const metadata: Metadata = {
  title: "Customer Profile | Customer Dashboard",
  description:
    "Manage your personal details, profile photo, and contact information.",
}

export default function CustomersProfile() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Customer Account
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
            My Profile
          </h1>
          <p className="text-sm text-[#979797]">
            Update your personal details, profile photo, and contact information
            used for rental bookings.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d9d9d9] bg-white px-3.5 py-1.5 text-xs font-medium text-[#000000] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white">
          <User className="size-3.5 text-[#b7555a]" aria-hidden="true" />
          Customer Profile
        </span>
      </div>

      <CustomerProfile />
    </div>
  )
}
