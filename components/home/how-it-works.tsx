import {
  CalendarDays,
  CreditCard,
  PackageCheck,
  Search,
  type LucideIcon,
} from "lucide-react";

interface StepItem {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const STEPS: StepItem[] = [
  {
    number: "01",
    title: "Browse Equipment",
    description:
      "Search the catalog by category, location, price, and availability to find the right tool for the job.",
    icon: Search,
  },
  {
    number: "02",
    title: "Choose Rental Dates",
    description:
      "Pick daily, weekly, or monthly dates and see the full rental estimate before you book.",
    icon: CalendarDays,
  },
  {
    number: "03",
    title: "Create Pending Order & Pay",
    description:
      "Submit your booking request, review the checkout details, and pay securely through Stripe.",
    icon: CreditCard,
  },
  {
    number: "04",
    title: "Confirm & Pick Up",
    description:
      "The owner reviews your paid request, confirms availability, and coordinates pickup or delivery.",
    icon: PackageCheck,
  },
];

export function HowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="relative overflow-hidden rounded-[2rem] border border-[#d9d9d9] bg-[#fafafa] px-5 py-12 sm:px-8 md:py-16 dark:border-white/10 dark:bg-[#141414]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-64 max-w-3xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-60 dark:opacity-30"
      />

      <div className="relative z-10">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            How It Works
          </span>
          <h2
            id="how-it-works-heading"
            className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
          >
            From search to signed-out gear in four steps
          </h2>
          <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
            A straightforward rental workflow designed to keep timelines clear
            and payments protected.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => {
            const Icon = step.icon;

            return (
              <li
                key={step.number}
                className="relative flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-[#b7555a] text-white shadow-sm shadow-[#b7555a]/30">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full border border-[#ffb700]/50 bg-[#ffb700]/15 px-2.5 py-0.5 text-xs font-bold text-[#7a5600] dark:text-[#ffb700]">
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
            );
          })}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;
