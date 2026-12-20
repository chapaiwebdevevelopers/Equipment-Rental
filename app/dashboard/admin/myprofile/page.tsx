import type { Metadata } from "next"

import { AdminProfile } from "@/components/dashboard/admin/profile/admin-profile"

export const metadata: Metadata = {
  title: "Admin Profile | Admin Dashboard",
  description:
    "View and update your administrator profile, contact details, and security information.",
}

export default function AdminProfilePage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Admin Control
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          My Profile
        </h1>
        <p className="text-sm text-[#979797]">
          Manage your administrator details, review your access, and keep the
          marketplace running smoothly.
        </p>
      </div>

      <AdminProfile />
    </div>
  )
}
