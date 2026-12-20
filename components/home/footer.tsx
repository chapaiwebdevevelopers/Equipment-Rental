import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Wrench,
} from "lucide-react";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/equipments", label: "All Equipment" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

const CONTACT_DETAILS = [
  {
    icon: Mail,
    label: "support@equipmentrental.example",
    href: "mailto:support@equipmentrental.example",
  },
  {
    icon: Phone,
    label: "+1 (555) 012-3456",
    href: "tel:+15550123456",
  },
  {
    icon: MapPin,
    label: "123 Rental Avenue, Suite 100",
    href: null,
  },
];

export function Footer() {
  return (
    <footer className="relative left-1/2 mt-16 w-screen -translate-x-1/2 overflow-hidden bg-[#0d0d0d] text-white">
      {/* Top accent line */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-[#b7555a] via-[#ffb700] to-[#b7555a]"
      />

      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 h-72 w-72 rounded-full bg-[#ffb700]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-0 h-80 w-80 rounded-full bg-[#b7555a]/15 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-14 pb-8 sm:px-6 md:pt-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand */}
          <div className="space-y-5 lg:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-semibold tracking-tight text-white"
              aria-label="Equipment Rental home"
            >
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-xl bg-[#b7555a] text-white shadow-lg shadow-[#b7555a]/30"
              >
                <Wrench className="size-5" />
              </span>
              <span className="text-xl">Equipment Rental</span>
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-[#ffb700]"
              />
            </Link>

            <p className="max-w-sm text-sm leading-7 text-white/60">
              Rent reliable tools, machinery, and equipment from trusted local
              owners — daily, weekly, or monthly.
            </p>

            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#ffb700]/15 text-[#ffb700]">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">
                  Verified owners &amp; protected payments
                </p>
                <p className="text-[11px] text-white/50">
                  Every listing reviewed before it goes live
                </p>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <nav
            aria-label="Footer quick links"
            className="space-y-5 lg:col-span-3"
          >
            <h3 className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-white/45 uppercase">
              <span
                aria-hidden="true"
                className="h-px w-5 rounded-full bg-[#ffb700]"
              />
              Quick Links
            </h3>
            <ul className="space-y-1">
              {QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 rounded-lg py-1.5 text-sm text-white/65 transition-colors hover:text-[#ffb700]"
                  >
                    {link.label}
                    <ArrowRight
                      className="size-3.5 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="space-y-5 lg:col-span-4">
            <h3 className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-white/45 uppercase">
              <span
                aria-hidden="true"
                className="h-px w-5 rounded-full bg-[#ffb700]"
              />
              Contact
            </h3>
            <ul className="space-y-3">
              {CONTACT_DETAILS.map((detail) => {
                const Icon = detail.icon;

                return (
                  <li key={detail.label}>
                    {detail.href ? (
                      <a
                        href={detail.href}
                        className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition-colors hover:border-[#ffb700]/35 hover:bg-white/[0.06]"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#b7555a]/25 bg-[#b7555a]/15 text-[#ff9aa0]">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="text-sm leading-snug text-white/70">
                          {detail.label}
                        </span>
                      </a>
                    ) : (
                      <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-[#b7555a]/25 bg-[#b7555a]/15 text-[#ff9aa0]">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="text-sm leading-snug text-white/70">
                          {detail.label}
                        </span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-white/50">
            © 2026 Equipment Rental. All rights reserved.
          </p>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-white/70">
            <CreditCard
              className="size-3.5 text-[#ffb700]"
              aria-hidden="true"
            />
            Secure payments powered by Stripe.
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
