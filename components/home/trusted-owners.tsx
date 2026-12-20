import { CheckCircle2, ShieldCheck } from "lucide-react";

const TRUST_POINTS = [
  "Owner profiles and equipment listings are reviewed before approval.",
  "Clear rental terms, conditions, and pricing are shown on every listing.",
  "Direct booking requests keep communication simple and transparent.",
  "Stripe-powered checkout protects every rental payment end to end.",
];

const TRUST_STATS = [
  { value: "100%", label: "Verified listings" },
  { value: "3", label: "Rental types" },
  { value: "Stripe", label: "Secure payments" },
  { value: "24/7", label: "Support" },
];

export function TrustedOwners() {
  return (
    <section aria-labelledby="trusted-owners-heading" className="py-14 md:py-20">
      <div className="relative overflow-hidden rounded-[2rem] border border-[#d9d9d9] bg-white shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-[#ffb700]/15 blur-3xl dark:bg-[#ffb700]/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-[#b7555a]/10 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 gap-10 p-6 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              Trusted Equipment Owners
            </span>

            <h2
              id="trusted-owners-heading"
              className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
            >
              Rent with confidence from verified local suppliers
            </h2>

            <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
              We connect renters with accountable equipment owners who keep
              their listings accurate, maintained, and ready to work.
            </p>

            <ul className="space-y-3 pt-1">
              {TRUST_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed text-[#666666] dark:text-[#a3a3a3]">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-[#b7555a]/20 bg-gradient-to-br from-[#b7555a]/8 via-white to-[#ffb700]/10 p-6 sm:p-8 dark:from-[#b7555a]/15 dark:via-[#1e1e1e] dark:to-[#ffb700]/10">
              <div className="flex items-center gap-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#b7555a] text-white shadow-md shadow-[#b7555a]/25">
                  <ShieldCheck className="size-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#000000] dark:text-white">
                    Verified owner network
                  </p>
                  <p className="text-xs text-[#979797]">
                    Reviewed listings, protected payments
                  </p>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 sm:gap-5">
                {TRUST_STATS.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#d9d9d9] bg-white/80 p-4 backdrop-blur-sm dark:border-white/10 dark:bg-[#0d0d0d]/50"
                  >
                    <dt className="text-xs font-medium text-[#979797]">
                      {stat.label}
                    </dt>
                    <dd className="mt-1 text-2xl font-bold tracking-tight text-[#000000] dark:text-white">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TrustedOwners;
