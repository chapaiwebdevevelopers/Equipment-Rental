import { Quote, Star } from "lucide-react";

interface ReviewItem {
  quote: string;
  name: string;
  role: string;
  initials: string;
}

const REVIEWS: ReviewItem[] = [
  {
    quote:
      "The excavator was in excellent condition and the owner confirmed our booking the same day. Transparent weekly pricing made budgeting simple.",
    name: "Ayesha Rahman",
    role: "Site Project Manager",
    initials: "AR",
  },
  {
    quote:
      "I rented a full camera kit for a weekend shoot. Checkout with Stripe was fast, and the equipment matched the listing exactly.",
    name: "Marcus Lee",
    role: "Freelance Photographer",
    initials: "ML",
  },
  {
    quote:
      "Great selection of audio and staging gear. Clear rental periods and responsive communication from the equipment owner.",
    name: "Priya Nair",
    role: "Event Producer",
    initials: "PN",
  },
  {
    quote:
      "Monthly rental rates saved us compared to buying. The booking flow was easy to follow and the payment confirmation was instant.",
    name: "Daniel Carter",
    role: "Landscaping Contractor",
    initials: "DC",
  },
];

export function CustomerReviews() {
  return (
    <section aria-labelledby="customer-reviews-heading" className="py-14 md:py-20">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Customer Reviews
          </span>
          <h2
            id="customer-reviews-heading"
            className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
          >
            Trusted by renters across every project
          </h2>
          <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
            Here is what customers say after booking and paying for equipment
            through the platform.
          </p>
        </div>

        <div className="inline-flex w-fit shrink-0 items-center gap-3 rounded-2xl border border-[#d9d9d9] bg-white px-4 py-3 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]">
          <span className="text-3xl font-bold tracking-tight text-[#000000] dark:text-white">
            4.8
          </span>
          <div className="space-y-1">
            <div
              className="flex items-center gap-0.5"
              aria-label="4.8 out of 5 stars"
            >
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="size-3.5 fill-[#ffb700] text-[#ffb700]"
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-xs font-medium text-[#979797]">
              average rating
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {REVIEWS.map((review) => (
          <figure
            key={review.name}
            className="flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs dark:border-white/15 dark:bg-[#1e1e1e]"
          >
            <Quote
              className="size-7 rotate-180 text-[#b7555a]/30"
              aria-hidden="true"
            />

            <blockquote className="flex-1 text-sm leading-relaxed text-[#666666] dark:text-[#a3a3a3]">
              &ldquo;{review.quote}&rdquo;
            </blockquote>

            <figcaption className="flex items-center gap-3 border-t border-[#d9d9d9]/70 pt-4 dark:border-white/10">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#b7555a]/15 text-xs font-bold text-[#b7555a]">
                {review.initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#000000] dark:text-white">
                  {review.name}
                </p>
                <p className="truncate text-xs text-[#979797]">{review.role}</p>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export default CustomerReviews;
