import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CalendarRange,
  CircleDollarSign,
  CreditCard,
  Handshake,
  MapPin,
  Search,
  ShieldCheck,
  Truck,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { Footer } from "@/components/home/footer"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "About Us | Equipment Rental",
  description:
    "Learn how Equipment Rental connects renters with verified local owners for tools, machinery, cameras, and event gear — with transparent pricing and secure Stripe payments.",
}

const STORY_IMAGE =
  "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1200&q=85"

interface StatItem {
  value: string
  label: string
}

const STATS: StatItem[] = [
  { value: "12K+", label: "Approved listings" },
  { value: "4.9/5", label: "Average renter rating" },
  { value: "98%", label: "On-time handovers" },
  { value: "24/7", label: "Support coverage" },
]

interface ValueItem {
  title: string
  description: string
  icon: LucideIcon
}

const VALUES: ValueItem[] = [
  {
    title: "Trust comes first",
    description:
      "Owners and listings are reviewed before they go live, so renters know exactly who they are dealing with.",
    icon: ShieldCheck,
  },
  {
    title: "Transparent pricing",
    description:
      "Daily, weekly, and monthly rates are shown up front with automatic estimates and no hidden charges.",
    icon: CircleDollarSign,
  },
  {
    title: "Flexible by design",
    description:
      "Rent for a single day, a full week, or a longer project and adjust the period as your work changes.",
    icon: CalendarRange,
  },
  {
    title: "Secure payments",
    description:
      "Every booking is completed through Stripe with instant confirmation and a protected receipt page.",
    icon: CreditCard,
  },
  {
    title: "Local community",
    description:
      "We help neighbourhood suppliers earn from idle equipment while renters get gear nearby.",
    icon: Handshake,
  },
  {
    title: "Built for real work",
    description:
      "From power tools to heavy machinery and production gear, the catalog is curated for professionals.",
    icon: Wrench,
  },
]

interface StepItem {
  number: string
  title: string
  description: string
  icon: LucideIcon
}

const STEPS: StepItem[] = [
  {
    number: "01",
    title: "Discover",
    description:
      "Search by equipment name or location, then filter by category, rental type, price, and availability.",
    icon: Search,
  },
  {
    number: "02",
    title: "Reserve",
    description:
      "Pick your rental dates and send a request. Owners confirm availability from their dashboard.",
    icon: CalendarRange,
  },
  {
    number: "03",
    title: "Pay securely",
    description:
      "Complete checkout through Stripe and receive instant confirmation for your booking.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Collect & build",
    description:
      "Meet the owner, collect the equipment, and get the job done — then return it when you are finished.",
    icon: Truck,
  },
]

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="about-heading"
        className="relative overflow-hidden py-12 md:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 mx-auto h-80 max-w-4xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-55 dark:opacity-30"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d9d9d9] bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#000000] shadow-xs dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              About Equipment Rental
            </span>

            <h1
              id="about-heading"
              className="text-4xl leading-[1.08] font-bold tracking-tight text-[#000000] sm:text-5xl dark:text-white"
            >
              Making equipment rental{" "}
              <span className="text-[#b7555a] underline decoration-[#ffb700]/70 decoration-2 underline-offset-6">
                simple and dependable
              </span>{" "}
              for everyone.
            </h1>

            <p className="max-w-2xl text-[15px] leading-7 text-[#666666] dark:text-[#a3a3a3]">
              Equipment Rental is a marketplace that connects contractors,
              creators, event teams, and growing businesses with verified local
              owners. Instead of buying gear you only need occasionally, you can
              rent exactly what the job requires — by the day, week, or month.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/equipments"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 rounded-full bg-[#b7555a] px-6 text-sm font-semibold text-white hover:bg-[#a44a4f]"
                )}
              >
                Browse equipment
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-full border-[#d9d9d9] px-6 text-sm font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                )}
              >
                Become an owner
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#666666] dark:text-[#a3a3a3]">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck
                  className="size-4 text-[#b7555a]"
                  aria-hidden="true"
                />
                Verified owners
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4 text-[#b7555a]" aria-hidden="true" />
                Local pickup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="size-4 text-[#b7555a]" aria-hidden="true" />
                Community driven
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#ff3c002b] via-transparent to-[#ffb700]/20 blur-2xl"
              />

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.75rem] border border-[#d9d9d9] bg-[#d9d9d9]/30 shadow-xl shadow-black/10 dark:border-white/15 dark:bg-[#1e1e1e]">
                <Image
                  src={STORY_IMAGE}
                  alt="Workshop tools and machinery prepared for rental"
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0d0d0d]/80 via-[#0d0d0d]/30 to-transparent"
                />

                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0d0d0d]/75 px-4 py-3 text-white backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      Gear that earns its keep
                    </p>
                    <p className="truncate text-xs text-white/75">
                      Shared between local owners and renters
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#ffb700] px-2.5 py-1 text-[11px] font-semibold text-[#000000]">
                    Since 2024
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section aria-label="Platform statistics" className="pb-6 md:pb-10">
        <dl className="grid grid-cols-2 gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs sm:grid-cols-4 dark:border-white/15 dark:bg-[#1e1e1e]">
          {STATS.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <dt className="order-2 text-xs font-semibold tracking-wider text-[#979797] uppercase">
                {stat.label}
              </dt>
              <dd className="text-3xl font-bold tracking-tight text-[#000000] dark:text-white">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Mission */}
      <section
        aria-labelledby="mission-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="space-y-3 lg:sticky lg:top-24">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[#ffb700]"
                />
                Our mission
              </span>
              <h2
                id="mission-heading"
                className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
              >
                Less ownership. More access.
              </h2>
              <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
                Most equipment sits idle for weeks between jobs. We turn that
                unused capacity into an opportunity for owners and a shortcut
                for renters.
              </p>

              <div
                aria-hidden="true"
                className="flex items-center gap-1.5 pt-2"
              >
                <span className="h-0.5 w-12 rounded-full bg-[#b7555a]" />
                <span className="size-1.5 rounded-full bg-[#ffb700]" />
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <p className="text-sm leading-7 text-[#666666] sm:text-base dark:text-[#a3a3a3]">
              We started Equipment Rental after watching small teams overspend
              on tools they would use twice a year. The alternative — a
              trustworthy local marketplace with clear pricing and secure
              payments — did not exist in a form that felt safe to use.
            </p>
            <p className="text-sm leading-7 text-[#666666] sm:text-base dark:text-[#a3a3a3]">
              Today the platform brings together owners who list their
              machinery, cameras, and event gear with renters who need them now.
              Every listing is reviewed, every booking has a clear rental
              period, and every payment is processed through Stripe.
            </p>

            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                "Reviewed owners and listings",
                "Transparent daily, weekly & monthly rates",
                "Pending-order flow before payment",
                "Favourites and rental history in one place",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 rounded-2xl border border-[#d9d9d9] bg-white px-4 py-3 text-sm text-[#000000] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
                >
                  <BadgeCheck
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Values */}
      <section
        aria-labelledby="values-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              What we stand for
            </span>
            <h2
              id="values-heading"
              className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
            >
              The principles behind every booking
            </h2>
            <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
              These commitments shape how we review listings, price rentals, and
              handle payments.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {VALUES.map((value) => {
              const Icon = value.icon

              return (
                <article
                  key={value.title}
                  className="flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#000000] dark:text-white">
                      {value.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#979797]">
                      {value.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        aria-labelledby="about-steps-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              How it works
            </span>
            <h2
              id="about-steps-heading"
              className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
            >
              From search to jobsite in four steps
            </h2>
          </div>

          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon

              return (
                <li
                  key={step.number}
                  className="flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="text-2xl font-bold tracking-tight text-[#d9d9d9] dark:text-white/15">
                      {step.number}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#000000] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#979797]">
                      {step.description}
                    </p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </section>

      {/* Call to action */}
      <section aria-labelledby="about-cta-heading" className="pb-4">
        <div className="relative overflow-hidden rounded-3xl border border-[#d9d9d9] bg-[#0d0d0d] px-6 py-12 text-white sm:px-10 md:py-14 dark:border-white/15">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 h-64 w-64 rounded-full bg-[#ffb700]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-0 h-64 w-64 rounded-full bg-[#b7555a]/20 blur-3xl"
          />

          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <h2
                id="about-cta-heading"
                className="text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Ready to rent smarter?
              </h2>
              <p className="text-sm leading-7 text-white/65">
                Browse verified equipment near you, or list the gear you already
                own and start earning from it.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/equipments"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 rounded-full bg-[#ffb700] px-6 text-sm font-semibold text-[#000000] hover:bg-[#e6a600]"
                )}
              >
                Find equipment
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-full border-white/25 bg-transparent px-6 text-sm font-medium text-white hover:border-[#ffb700] hover:text-[#ffb700]"
                )}
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
