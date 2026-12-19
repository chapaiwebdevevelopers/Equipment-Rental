import type { Metadata } from "next"

import { UsersTable } from "@/components/dashboard/admin/users-table"

export const metadata: Metadata = {
  title: "All Users | Admin Dashboard",
  description:
    "View all registered users and manage their roles and account statuses.",
}

export default function AllUsersPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Admin Control
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          All Users
        </h1>
        <p className="text-sm text-[#979797]">
          View every registered account and manage user roles and statuses.
        </p>
      </div>

      <UsersTable />
    </div>
  )
}
