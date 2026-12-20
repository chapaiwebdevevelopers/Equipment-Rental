import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { AlertCircle, ArrowRight, CalendarDays } from "lucide-react"

import { CustomerRentals } from "@/components/dashboard/customer/rentals/customer-rentals"
import { buttonVariants } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { getCustomerBookings } from "@/lib/checkout"
import { cn } from "@/lib/utils"
import type { CheckoutOrder } from "@/type"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "My Rentals | Customer Dashboard",
  description:
    "View all your booked equipment, rental periods, statuses, and payments.",
}

export default async function CustomerRentalsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const user = session?.user ?? null

  let bookings: CheckoutOrder[] = []
  let loadError: string | null = null

  if (user) {
    try {
      bookings = await getCustomerBookings(user.id)
    } catch (error) {
      console.error("Failed to load customer bookings:", error)
      loadError =
        error instanceof Error
          ? error.message
          : "Unable to load your rentals right now."
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Customer Dashboard
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
            My Rentals
          </h1>
          <p className="text-sm text-[#979797]">
            View all the equipment you have booked, along with rental periods,
            statuses, and payment details.
          </p>
        </div>

        <Link
          href="/equipments"
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 w-fit rounded-full bg-[#b7555a] px-6 text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:bg-[#b7555a]/90"
          )}
        >
          <CalendarDays className="size-4" aria-hidden="true" />
          Browse Equipment
        </Link>
      </div>

      {!user ? (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-[#d9d9d9] bg-white px-6 py-16 text-center dark:border-white/15 dark:bg-[#1e1e1e]">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
            <CalendarDays className="size-7" aria-hidden="true" />
          </span>
          <div className="space-y-1.5">
            <p className="text-lg font-semibold text-[#000000] dark:text-white">
              Sign in to view your rentals
            </p>
            <p className="mx-auto max-w-md text-sm text-[#979797]">
              Log in as a customer to see all the equipment you have booked.
            </p>
          </div>
          <Link
            href={`/login?callbackUrl=${encodeURIComponent(
              "/dashboard/customer/myrentals"
            )}`}
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-10 rounded-full bg-[#b7555a] px-5 text-sm font-semibold text-white hover:bg-[#b7555a]/90"
            )}
          >
            Sign in
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#b7555a]/30 bg-[#ff3c002b]/30 px-4 py-3 text-sm text-[#b7555a] dark:bg-[#b7555a]/15 dark:text-[#ff9aa0]"
        >
          <AlertCircle
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <span>Unable to load your rentals: {loadError}</span>
        </div>
      ) : (
        <CustomerRentals bookings={bookings} />
      )}
    </div>
  )
}
