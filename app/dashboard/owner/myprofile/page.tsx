import type { Metadata } from "next";

import { OwnerProfile } from "@/components/dashboard/owner/profile/owner-profile";

export const metadata: Metadata = {
  title: "Owner Profile | Owner Dashboard",
  description:
    "View and update your owner profile, contact details, and rental business information.",
};

export default function OwnerProfilePage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="space-y-1.5">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Owner Account
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
          My Profile
        </h1>
        <p className="text-sm text-[#979797]">
          Manage your personal details, business information, and how renters
          can reach you.
        </p>
      </div>

      <OwnerProfile />
    </div>
  );
}
