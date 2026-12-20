import {
  CalendarRange,
  CircleDollarSign,
  CreditCard,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

interface ReasonItem {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const REASONS: ReasonItem[] = [
  {
    number: "01",
    title: "Affordable Rental Prices",
    description:
      "Compare clear daily, weekly, and monthly rates with no hidden fees, so you only pay for the time you need.",
    icon: CircleDollarSign,
  },
  {
    number: "02",
    title: "Verified Equipment Owners",
    description:
      "Every owner and listing is reviewed before it goes live, helping you rent from trusted local suppliers.",
    icon: ShieldCheck,
  },
  {
    number: "03",
    title: "Flexible Rental Periods",
    description:
      "Book by the day, week, or month with automatic price estimates and a simple pending-order flow.",
    icon: CalendarRange,
  },
  {
    number: "04",
    title: "Secure Stripe Payments",
    description:
      "Complete checkout through Stripe and receive instant payment confirmation on a protected success page.",
    icon: CreditCard,
  },
];

export function WhyChooseUs() {
  return (
    <section aria-labelledby="why-choose-us-heading" className="py-14 md:py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <div className="space-y-3 lg:sticky lg:top-24">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              Why Choose Us
            </span>
            <h2
              id="why-choose-us-heading"
              className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
            >
              A better way to rent professional equipment
            </h2>
            <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
              Built for contractors, creators, event teams, and growing
              businesses that need dependable gear without the overhead.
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
          {REASONS.map((reason) => {
            const Icon = reason.icon;

            return (
              <article
                key={reason.number}
                className="flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b7555a]/10 text-[#b7555a]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="text-2xl font-bold tracking-tight text-[#d9d9d9] dark:text-white/15">
                    {reason.number}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-bold text-[#000000] dark:text-white">
                    {reason.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#979797]">
                    {reason.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
