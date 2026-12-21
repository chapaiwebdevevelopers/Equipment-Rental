import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  Blocks,
  Check,
  CircleDollarSign,
  Code,
  CreditCard,
  Database,
  Heart,
  LayoutDashboard,
  ListChecks,
  Lock,
  Palette,
  RotateCcw,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Store,
  SunMoon,
  Upload,
  User,
  Users,
  Wrench,
  XCircle,
  type LucideIcon,
} from "lucide-react"

import { Footer } from "@/components/home/footer"
import { buttonVariants } from "@/components/ui/button"
import { EQUIPMENT_STATUSES, RENTAL_TYPES } from "@/const/required"
import { RENTAL_STATUSES } from "@/const/features"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Features | Equipment Rental",
  description:
    "Explore the features, roles, technology stack, and rental workflow behind Equipment Rental — a Next.js marketplace with Better Auth, MongoDB, Stripe, and ImgBB.",
}

interface RoleCard {
  name: string
  tagline: string
  description: string
  icon: LucideIcon
  signUpNote: string
  actions: string[]
}

const ROLE_CARDS: RoleCard[] = [
  {
    name: "Customer",
    tagline: "Rent what the job needs",
    description:
      "Renters browse verified gear, book it for the right period, pay securely, and keep every booking in one dashboard.",
    icon: User,
    signUpNote: "Default role on sign-up",
    actions: [
      "Browse approved equipment with search, category, rental type, price, and availability filters",
      "Sort the catalog and open full equipment details, owner info, and rental terms",
      "Save favorites and revisit them from the customer dashboard",
      "Pick daily, weekly, or monthly dates and see a live price estimate before booking",
      "Submit a booking request and complete payment through Stripe checkout",
      "Track every booking, payment status, and rental period in My Rentals",
      "Manage profile details and upload a profile photo",
    ],
  },
  {
    name: "Owner",
    tagline: "Earn from idle gear",
    description:
      "Suppliers list their tools and machinery, keep availability accurate, and move each booking through its lifecycle.",
    icon: Store,
    signUpNote: "Selectable during registration",
    actions: [
      "Add equipment with photos, category, condition, brand, model, quantity, and rental terms",
      "Set daily, weekly, and monthly rates plus the pickup location",
      "Upload listing images through the ImgBB upload route",
      "Edit or delete listings from My Equipment",
      "Review incoming rental requests for their own equipment",
      "Update booking statuses from pending through pickup, active rental, and completion",
      "Maintain an owner profile with business and contact details",
    ],
  },
  {
    name: "Admin",
    tagline: "Keep the marketplace trustworthy",
    description:
      "Administrators moderate listings, manage users and roles, and oversee every rental and payment on the platform.",
    icon: ShieldCheck,
    signUpNote: "Assigned through role management",
    actions: [
      "View and search all registered users with their role, status, and join date",
      "Change user roles and update account statuses",
      "Approve, reject, update, or delete any equipment listing",
      "Oversee all rentals with status and payment filters",
      "Monitor platform totals for users, listings, and bookings",
      "Manage their own admin profile and security",
    ],
  },
]

interface CoreFeature {
  title: string
  description: string
  icon: LucideIcon
}

const CORE_FEATURES: CoreFeature[] = [
  {
    title: "Smart equipment catalog",
    description:
      "Search by name or location, then narrow results with category, rental type, price range, and availability filters, with sort options to surface the right gear fast.",
    icon: Search,
  },
  {
    title: "Live rental estimates",
    description:
      "Daily, weekly, and monthly pricing is calculated automatically — including week rounding rules — so renters see the full total before submitting a request.",
    icon: CircleDollarSign,
  },
  {
    title: "Favorites & saved gear",
    description:
      "Customers can save equipment to their favorites and manage the list from their dashboard whenever they are ready to book.",
    icon: Heart,
  },
  {
    title: "Stripe-powered checkout",
    description:
      "A dedicated route handler creates a Stripe Checkout session for the booking, and payment status is tracked per rental through the confirmation page.",
    icon: CreditCard,
  },
  {
    title: "Server-side photo uploads",
    description:
      "Equipment photos, listing images, and profile avatars are uploaded through a server route to ImgBB, keeping API keys off the client.",
    icon: Upload,
  },
  {
    title: "Role-based dashboards",
    description:
      "Separate dashboard areas for customers, owners, and admins, each guarded on the server before any page or data is rendered.",
    icon: LayoutDashboard,
  },
  {
    title: "Booking request workflow",
    description:
      "Every booking starts as PENDING, giving owners a chance to review before pickup while customers can pay and follow the status in real time.",
    icon: ListChecks,
  },
  {
    title: "Theme-aware responsive UI",
    description:
      "Light and dark themes across every screen, mobile-friendly filters and tables, and a collapsible dashboard sidebar on smaller displays.",
    icon: SunMoon,
  },
]

interface TechGroup {
  title: string
  description: string
  icon: LucideIcon
  items: string[]
}

const TECH_GROUPS: TechGroup[] = [
  {
    title: "Framework & rendering",
    description:
      "Modern App Router architecture with server-rendered pages and client interactivity where needed.",
    icon: Code,
    items: [
      "Next.js 16 (App Router, Turbopack)",
      "React 19 Server & Client Components",
      "Route Handlers for API endpoints",
      "Server Actions for token-authenticated requests",
    ],
  },
  {
    title: "Language & styling",
    description:
      "Typed end to end with a utility-first design system and custom brand palette.",
    icon: Palette,
    items: [
      "TypeScript 5",
      "Tailwind CSS v4 + tw-animate-css",
      "class-variance-authority & cn utilities",
      "next-themes light / dark mode",
    ],
  },
  {
    title: "UI components",
    description:
      "Accessible primitives composed into reusable, consistent interface pieces.",
    icon: Blocks,
    items: [
      "shadcn/ui component patterns",
      "@base-ui/react primitives (accordion, sidebar, inputs)",
      "lucide-react icons",
      "Custom toast notification store",
    ],
  },
  {
    title: "Authentication & security",
    description:
      "Session-based authentication with role-aware authorization on both server and client.",
    icon: Lock,
    items: [
      "Better Auth (email/password + Google OAuth)",
      "@better-auth/mongo-adapter sessions in MongoDB",
      "Role field: admin, owner, customer",
      "requireRole server guards + Bearer token forwarding",
    ],
  },
  {
    title: "Data & backend",
    description:
      "MongoDB storage with a REST backend accessed through typed helpers.",
    icon: Database,
    items: [
      "MongoDB via the official mongodb driver (rentaldb)",
      "REST backend URL from NEXT_PUBLIC_SERVER_URL",
      "Token-authenticated fetch wrapper in lib/actions",
      "/api/auth/[...all] Better Auth handler",
    ],
  },
  {
    title: "Payments",
    description:
      "Secure card payments handled by Stripe with booking-linked sessions.",
    icon: CreditCard,
    items: [
      "stripe server SDK for Checkout Sessions",
      "@stripe/stripe-js on the client",
      "Payment states: PENDING, PAID, FAILED, CANCELLED",
      "Dedicated success and checkout pages",
    ],
  },
  {
    title: "Media & uploads",
    description:
      "Hosted image delivery for listings and profiles without managing file storage.",
    icon: Upload,
    items: [
      "ImgBB upload service",
      "Server route /api/upload/imgbb",
      "Equipment photos, listing images, and avatars",
    ],
  },
  {
    title: "Tooling & quality",
    description:
      "Consistent formatting, linting, and type checks built into the project scripts.",
    icon: Wrench,
    items: [
      "ESLint 9 + eslint-config-next",
      "Prettier + prettier-plugin-tailwindcss",
      "Scripts: dev, build, lint, typecheck, format",
    ],
  },
]

const ARCHITECTURE_STEPS: {
  number: string
  title: string
  description: string
}[] = [
  {
    number: "01",
    title: "Interface",
    description:
      "Server Components render the catalog, marketing pages, and dashboards. Client components handle forms, filters, modals, and toasts.",
  },
  {
    number: "02",
    title: "Identity",
    description:
      "Better Auth resolves the session from MongoDB and exposes the user's role. Each dashboard layout calls requireRole before rendering.",
  },
  {
    number: "03",
    title: "Data",
    description:
      "Server actions attach the session token as an Authorization: Bearer header and call the rental backend; public helpers fetch approved equipment.",
  },
  {
    number: "04",
    title: "Payments & media",
    description:
      "Next.js route handlers create Stripe Checkout sessions and proxy image uploads to ImgBB, keeping every secret on the server.",
  },
]

const EXCEPTION_STATUSES = ["CANCELLED", "REJECTED", "OVERDUE", "DISPUTED"]
const PRIMARY_STATUSES = RENTAL_STATUSES.filter(
  (status) => !EXCEPTION_STATUSES.includes(status)
)

function formatStatus(status: string): string {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

function getEquipmentStatusClass(status: string): string {
  switch (status) {
    case "Approved":
    case "Available":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
    case "Rented":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300"
    case "Pending":
      return "border-[#ffb700]/50 bg-[#ffb700]/15 text-[#000000] dark:text-[#ffb700]"
    case "Maintenance":
      return "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300"
    default:
      return "border-[#b7555a]/40 bg-[#b7555a]/10 text-[#b7555a] dark:text-[#ff9aa0]"
  }
}

export default function FeaturesPage() {
  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="features-heading"
        className="relative overflow-hidden py-12 md:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 mx-auto h-80 max-w-4xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-55 dark:opacity-30"
        />

        <div className="relative z-10 mx-auto max-w-3xl space-y-5 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#d9d9d9] bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#000000] shadow-xs dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Platform Features
          </span>

          <h1
            id="features-heading"
            className="text-4xl leading-[1.08] font-bold tracking-tight text-[#000000] sm:text-5xl dark:text-white"
          >
            One marketplace,{" "}
            <span className="text-[#b7555a] underline decoration-[#ffb700]/70 decoration-2 underline-offset-6">
              three roles
            </span>
            , built on a modern stack.
          </h1>

          <p className="mx-auto max-w-2xl text-[15px] leading-7 text-[#666666] dark:text-[#a3a3a3]">
            Equipment Rental connects customers who need gear with owners who
            have it, while admins keep listings and rentals trustworthy. Here is
            everything the platform can do, who can do it, and the technology
            that powers it.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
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
              Create an account
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#666666] dark:text-[#a3a3a3]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="size-4 text-[#b7555a]"
                aria-hidden="true"
              />
              Role-guarded dashboards
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CreditCard
                className="size-4 text-[#b7555a]"
                aria-hidden="true"
              />
              Stripe checkout
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Database className="size-4 text-[#b7555a]" aria-hidden="true" />
              MongoDB-backed
            </span>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section
        aria-labelledby="roles-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              Roles &amp; actions
            </span>
            <h2
              id="roles-heading"
              className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
            >
              What each role can do
            </h2>
            <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
              Every account has a role — customer, owner, or admin — that
              determines which dashboard and actions are available.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {ROLE_CARDS.map((role) => {
              const Icon = role.icon

              return (
                <article
                  key={role.name}
                  className="flex flex-col gap-5 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="rounded-full border border-[#ffb700]/40 bg-[#ffb700]/15 px-2.5 py-1 text-[11px] font-semibold text-[#000000] dark:text-[#ffb700]">
                        {role.name}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xl font-bold tracking-tight text-[#000000] dark:text-white">
                        {role.tagline}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#979797]">
                        {role.description}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2.5">
                    {role.actions.map((action) => (
                      <li
                        key={action}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#666666] dark:text-[#a3a3a3]"
                      >
                        <span className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full bg-[#b7555a]/10 text-[#b7555a]">
                          <Check className="size-3" aria-hidden="true" />
                        </span>
                        {action}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto flex items-center gap-2 border-t border-[#d9d9d9] pt-4 text-xs font-medium text-[#979797] dark:border-white/10">
                    <BadgeCheck
                      className="size-3.5 text-[#b7555a]"
                      aria-hidden="true"
                    />
                    {role.signUpNote}
                  </div>
                </article>
              )
            })}
          </div>

          <p className="flex items-start gap-2 rounded-2xl border border-[#d9d9d9] bg-white px-4 py-3 text-xs leading-relaxed text-[#666666] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-[#a3a3a3]">
            <Users
              className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
              aria-hidden="true"
            />
            Public sign-up creates Customer or Owner accounts. Admin access is
            granted only through role management, and every dashboard layout
            verifies the session role on the server before rendering.
          </p>
        </div>
      </section>

      {/* Core features */}
      <section
        aria-labelledby="core-features-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              What the platform does
            </span>
            <h2
              id="core-features-heading"
              className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
            >
              Features built for real rentals
            </h2>
            <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
              From discovery and booking to payments and moderation — every step
              of the rental journey is covered.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CORE_FEATURES.map((feature) => {
              const Icon = feature.icon

              return (
                <article
                  key={feature.title}
                  className="flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>

                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#000000] dark:text-white">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#979797]">
                      {feature.description}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Workflow & statuses */}
      <section
        aria-labelledby="workflow-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="relative overflow-hidden rounded-[2rem] border border-[#d9d9d9] bg-[#0d0d0d] px-5 py-10 text-white shadow-sm sm:px-8 md:py-12 dark:border-white/15">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 right-0 h-72 w-72 rounded-full bg-[#ffb700]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 left-0 h-80 w-80 rounded-full bg-[#b7555a]/20 blur-3xl"
          />

          <div className="relative z-10 space-y-10">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#ffb700] uppercase">
                <span
                  aria-hidden="true"
                  className="h-px w-5 rounded-full bg-[#ffb700]"
                />
                Rental workflow
              </span>
              <h2
                id="workflow-heading"
                className="text-3xl font-bold tracking-tight sm:text-4xl"
              >
                Every booking has a clear lifecycle
              </h2>
              <p className="text-sm leading-relaxed text-white/65 sm:text-base">
                Owners move rental requests through a defined set of statuses
                while customers and admins see the same state everywhere.
                Rentals support {RENTAL_TYPES.join(", ").toLowerCase()} rental
                periods.
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold tracking-wide text-white/80">
                  Standard rental flow
                </h3>
                <ol className="flex flex-wrap items-center gap-2">
                  {PRIMARY_STATUSES.map((status, index) => (
                    <li key={status} className="flex items-center gap-2">
                      <span className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/90">
                        {formatStatus(status)}
                      </span>
                      {index < PRIMARY_STATUSES.length - 1 ? (
                        <ArrowRight
                          className="size-3.5 text-white/35"
                          aria-hidden="true"
                        />
                      ) : null}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <RotateCcw
                      className="size-4 text-[#ffb700]"
                      aria-hidden="true"
                    />
                    Exception statuses
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                    Bookings can also end in these states when something goes
                    wrong or a request is declined.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {EXCEPTION_STATUSES.map((status) => (
                      <span
                        key={status}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#b7555a]/40 bg-[#b7555a]/15 px-3 py-1 text-xs font-medium text-[#ff9aa0]"
                      >
                        <XCircle className="size-3" aria-hidden="true" />
                        {formatStatus(status)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Sparkles
                      className="size-4 text-[#ffb700]"
                      aria-hidden="true"
                    />
                    Listing moderation states
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/55">
                    New listings start as Pending and are reviewed by an admin
                    before they appear in the public catalog.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {EQUIPMENT_STATUSES.map((status) => (
                      <span
                        key={status}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium",
                          getEquipmentStatusClass(status)
                        )}
                      >
                        {status}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section
        aria-labelledby="tech-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="space-y-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              Technology stack
            </span>
            <h2
              id="tech-heading"
              className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
            >
              The tools behind the marketplace
            </h2>
            <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
              A fully typed Next.js application with managed authentication,
              Stripe payments, MongoDB persistence, and hosted image uploads.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_GROUPS.map((group) => {
              const Icon = group.icon

              return (
                <article
                  key={group.title}
                  className="flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <div className="space-y-3">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="text-base font-bold text-[#000000] dark:text-white">
                        {group.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#979797]">
                        {group.description}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-auto space-y-2 border-t border-[#d9d9d9] pt-4 dark:border-white/10">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2 text-xs leading-relaxed font-medium text-[#666666] dark:text-[#a3a3a3]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#ffb700]"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* Architecture flow */}
      <section
        aria-labelledby="architecture-heading"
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
                How it fits together
              </span>
              <h2
                id="architecture-heading"
                className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
              >
                From click to confirmed rental
              </h2>
              <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
                The client stays fast and safe: pages are rendered on the
                server, sensitive actions run through server code, and every
                external service secret lives in environment variables.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { icon: Server, label: "Next.js server" },
                  { icon: Database, label: "MongoDB" },
                  { icon: CreditCard, label: "Stripe" },
                ].map((chip) => {
                  const Icon = chip.icon

                  return (
                    <span
                      key={chip.label}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#d9d9d9] bg-white px-3 py-1.5 text-xs font-medium text-[#666666] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-[#a3a3a3]"
                    >
                      <Icon
                        className="size-3.5 text-[#b7555a]"
                        aria-hidden="true"
                      />
                      {chip.label}
                    </span>
                  )
                })}
              </div>

              <div
                aria-hidden="true"
                className="flex items-center gap-1.5 pt-2"
              >
                <span className="h-0.5 w-12 rounded-full bg-[#b7555a]" />
                <span className="size-1.5 rounded-full bg-[#ffb700]" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ol className="space-y-4">
              {ARCHITECTURE_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="flex items-start gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-5 shadow-xs sm:p-6 dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#b7555a]/10 text-sm font-bold text-[#b7555a]">
                    {step.number}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#000000] dark:text-white">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#979797]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        aria-labelledby="features-cta-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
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
                id="features-cta-heading"
                className="text-3xl font-bold tracking-tight sm:text-4xl"
              >
                See the features in action
              </h2>
              <p className="text-sm leading-7 text-white/65">
                Browse the live catalog to explore the filters, rental
                estimates, and checkout flow — or create an account to start
                renting or listing equipment.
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
                Explore equipment
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-full border-white/25 bg-transparent px-6 text-sm font-medium text-white hover:border-[#ffb700] hover:text-[#ffb700]"
                )}
              >
                Ask a question
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
