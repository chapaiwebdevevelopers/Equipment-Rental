import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react"

import { ContactForm } from "@/components/contact/contact-form"
import { Footer } from "@/components/home/footer"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Contact Us | Equipment Rental",
  description:
    "Get in touch with the Equipment Rental team for booking help, listing support, payments, or general questions. We reply within one business day.",
}

interface ContactChannel {
  label: string
  value: string
  hint: string
  href: string | null
  icon: LucideIcon
}

const CONTACT_CHANNELS: ContactChannel[] = [
  {
    label: "Email us",
    value: "support@equipmentrental.example",
    hint: "Best for booking, billing, and listing questions.",
    href: "mailto:support@equipmentrental.example",
    icon: Mail,
  },
  {
    label: "Call support",
    value: "+1 (555) 012-3456",
    hint: "Mon–Sat, 8:00 AM – 8:00 PM local time.",
    href: "tel:+15550123456",
    icon: Phone,
  },
  {
    label: "Visit the office",
    value: "123 Rental Avenue, Suite 100",
    hint: "Appointments recommended before dropping by.",
    href: null,
    icon: MapPin,
  },
]

const SUPPORT_HOURS = [
  { day: "Monday – Friday", hours: "8:00 AM – 8:00 PM" },
  { day: "Saturday", hours: "9:00 AM – 5:00 PM" },
  { day: "Sunday", hours: "Closed (email monitored)" },
]

interface FaqItem {
  question: string
  answer: string
}

const FAQS: FaqItem[] = [
  {
    question: "How do I book a piece of equipment?",
    answer:
      "Open the equipment you need from the catalog, choose your rental dates, and submit a booking request. You will be taken through checkout, where payment is processed securely through Stripe. The owner then confirms availability before pickup.",
  },
  {
    question: "How do owners get paid?",
    answer:
      "Renters pay through Stripe at checkout. Once the rental is confirmed and completed, the owner receives the rental amount to their connected payout details, with the platform fee already accounted for.",
  },
  {
    question: "What do I need to bring for pickup?",
    answer:
      "Bring a valid photo ID and the booking confirmation from your dashboard. Some owners may ask for a deposit or proof of insurance for high-value machinery — include any such requirements in your listing notes if you are an owner.",
  },
  {
    question: "Can I cancel or change a rental?",
    answer:
      "Reach out to the owner from your rental dashboard as early as possible. Changes are easiest before the owner confirms the order. For paid bookings, contact support and we will help coordinate a cancellation or reschedule.",
  },
  {
    question: "How are listings verified?",
    answer:
      "Every owner account and equipment listing is reviewed by our team before it appears in the catalog. We check photos, descriptions, categories, and pricing so renters know what to expect.",
  },
  {
    question: "I have a problem with a payment. Who should I contact?",
    answer:
      "Email support with your booking reference and the email you used at checkout. We will look into the Stripe charge and work with you and the owner to resolve it within one business day.",
  },
]

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section
        aria-labelledby="contact-heading"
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
            Contact Us
          </span>

          <h1
            id="contact-heading"
            className="text-4xl leading-[1.08] font-bold tracking-tight text-[#000000] sm:text-5xl dark:text-white"
          >
            Let&apos;s get you the{" "}
            <span className="text-[#b7555a] underline decoration-[#ffb700]/70 decoration-2 underline-offset-6">
              right gear
            </span>{" "}
            — or the right answer.
          </h1>

          <p className="mx-auto max-w-2xl text-[15px] leading-7 text-[#666666] dark:text-[#a3a3a3]">
            Questions about a booking, a listing, or a payment? Send us a
            message and a real person from our team will get back to you —
            usually within one business day.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-[#666666] dark:text-[#a3a3a3]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck
                className="size-4 text-[#b7555a]"
                aria-hidden="true"
              />
              Secure support, no share of your payment details
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-[#b7555a]" aria-hidden="true" />
              Replies within 1 business day
            </span>
          </div>
        </div>
      </section>

      {/* Contact info + form */}
      <section
        aria-label="Contact details and message form"
        className="grid grid-cols-1 gap-8 pb-14 md:pb-20 lg:grid-cols-12 lg:gap-10"
      >
        {/* Left column: channels + hours */}
        <div className="space-y-6 lg:col-span-5">
          <div className="relative overflow-hidden rounded-3xl border border-[#d9d9d9] bg-[#0d0d0d] p-6 text-white shadow-sm sm:p-8 dark:border-white/15">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-[#ffb700]/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-28 -left-16 h-64 w-64 rounded-full bg-[#b7555a]/20 blur-3xl"
            />

            <div className="relative z-10 space-y-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-white/45 uppercase">
                  <span
                    aria-hidden="true"
                    className="h-px w-5 rounded-full bg-[#ffb700]"
                  />
                  Get in touch
                </span>
                <h2 className="text-2xl font-bold tracking-tight">
                  Talk to the Equipment Rental team
                </h2>
                <p className="text-sm leading-relaxed text-white/65">
                  Pick whichever channel suits you best. For fastest help with
                  an existing booking, include your booking reference.
                </p>
              </div>

              <ul className="space-y-3">
                {CONTACT_CHANNELS.map((channel) => {
                  const Icon = channel.icon
                  const content = (
                    <>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#b7555a]/25 bg-[#b7555a]/15 text-[#ff9aa0]">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-semibold tracking-wider text-white/45 uppercase">
                          {channel.label}
                        </span>
                        <span className="block truncate text-sm font-semibold text-white">
                          {channel.value}
                        </span>
                        <span className="block text-xs leading-relaxed text-white/55">
                          {channel.hint}
                        </span>
                      </span>
                    </>
                  )

                  return (
                    <li key={channel.label}>
                      {channel.href ? (
                        <a
                          href={channel.href}
                          className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 transition-colors hover:border-[#ffb700]/35 hover:bg-white/[0.06]"
                        >
                          {content}
                        </a>
                      ) : (
                        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                          {content}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-white/45 uppercase">
                  <Clock
                    className="size-3.5 text-[#ffb700]"
                    aria-hidden="true"
                  />
                  Support hours
                </div>
                <dl className="mt-3 space-y-2 text-sm">
                  {SUPPORT_HOURS.map((entry) => (
                    <div
                      key={entry.day}
                      className="flex items-center justify-between gap-4"
                    >
                      <dt className="text-white/60">{entry.day}</dt>
                      <dd className="text-right font-medium text-white/90">
                        {entry.hours}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-3xl border border-[#d9d9d9] bg-white p-5 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#ffb700]/15 text-[#b7555a]">
              <Wrench className="size-4" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#000000] dark:text-white">
                Thinking about renting out your gear?
              </h3>
              <p className="text-sm leading-relaxed text-[#979797]">
                Create an owner account, list your equipment with daily, weekly,
                or monthly rates, and start earning from unused tools.
              </p>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-[#b7555a] transition-colors hover:text-[#a44a4f]"
              >
                Become an owner
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right column: form card */}
        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-sm sm:p-8 dark:border-[#1e1e1e] dark:bg-[#1e1e1e]">
            <div className="mb-7 space-y-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                <span
                  aria-hidden="true"
                  className="h-0.5 w-6 rounded-full bg-[#b7555a]"
                />
                Send a message
              </span>
              <h2
                id="contact-form-heading"
                className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white"
              >
                How can we help?
              </h2>
              <p className="text-sm leading-relaxed text-[#979797]">
                Fill in the form and we&apos;ll route your message to the right
                team — bookings, listings, payments, or account support.
              </p>
            </div>

            <ContactForm />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        aria-labelledby="contact-faq-heading"
        className="border-t border-[#d9d9d9] py-14 md:py-20 dark:border-white/10"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <div className="space-y-3 lg:sticky lg:top-24">
              <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[#ffb700]"
                />
                Common questions
              </span>
              <h2
                id="contact-faq-heading"
                className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
              >
                Answers before you ask
              </h2>
              <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
                The quick answers renters and owners look for most often. Still
                stuck? Send a message above and we&apos;ll take it from there.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/equipments"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                  )}
                >
                  Browse equipment
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/about"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-9 rounded-full border-[#d9d9d9] px-4 text-xs font-medium text-[#000000] hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:text-white"
                  )}
                >
                  About us
                </Link>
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

          <div className="lg:col-span-8">
            <div className="space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl border border-[#d9d9d9] bg-white px-5 py-1 shadow-xs transition-colors open:border-[#b7555a]/40 dark:border-white/15 dark:bg-[#1e1e1e]"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-sm font-semibold text-[#000000] dark:text-white [&::-webkit-details-marker]:hidden">
                    <span className="flex items-start gap-2.5">
                      <MessageSquareText
                        className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                        aria-hidden="true"
                      />
                      {faq.question}
                    </span>
                    <ChevronDown
                      className="size-4 shrink-0 text-[#979797] transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="border-t border-[#d9d9d9] py-4 pl-6.5 text-sm leading-7 text-[#666666] dark:border-white/10 dark:text-[#a3a3a3]">
                    {faq.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </>
  )
}
