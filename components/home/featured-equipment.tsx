import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  MapPin,
  Sparkles,
  Wrench,
} from "lucide-react";

import { cn } from "@/lib/utils";

type EquipmentCondition = "New" | "Like New" | "Good" | "Fair";

interface FeaturedEquipmentItem {
  id: string;
  owner: string;
  category: string;
  title: string;
  description: string;
  price: string;
  rentalType: string;
  available: number;
  condition: EquipmentCondition;
  image: string;
}

const FEATURED_EQUIPMENTS: FeaturedEquipmentItem[] = [
  {
    id: "quyn-sexton-power-tools",
    owner: "Quyn Sexton",
    category: "Power Tools",
    title: "Dolore ut explicabo",
    description: "Adipisci in suscipit",
    price: "$202.00",
    rentalType: "daily",
    available: 539,
    condition: "New",
    image:
      "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "wanda-merritt-audio-lighting",
    owner: "Wanda Merritt",
    category: "Audio & Lighting",
    title: "Voluptatem et autem",
    description: "Ut quia aut enim et",
    price: "$63.00",
    rentalType: "daily",
    available: 178,
    condition: "Fair",
    image:
      "https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "nayda-colon-generators-power",
    owner: "Nayda Colon",
    category: "Generators & Power",
    title: "Voluptas alias hic q",
    description: "Saepe ullamco magnam",
    price: "$531.00",
    rentalType: "monthly",
    available: 609,
    condition: "Fair",
    image:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "bryar-wise-power-tools",
    owner: "Bryar Wise",
    category: "Power Tools",
    title: "Natus nulla est itaq",
    description: "Qui nisi nihil id ar",
    price: "$197.00",
    rentalType: "weekly",
    available: 172,
    condition: "Fair",
    image:
      "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "jacob-gay-heavy-machinery",
    owner: "Jacob Gay",
    category: "Heavy Machinery",
    title: "Qui ad odio ut eos",
    description: "Debitis in et proide",
    price: "$448.00",
    rentalType: "monthly",
    available: 489,
    condition: "Like New",
    image:
      "https://images.unsplash.com/photo-1680463990599-9d318aaecf71?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "blossom-frederick-power-tools",
    owner: "Blossom Frederick",
    category: "Power Tools",
    title: "Commodo commodi veli",
    description: "Sequi dolores aut eo",
    price: "$528.00",
    rentalType: "monthly",
    available: 5,
    condition: "Good",
    image:
      "https://images.unsplash.com/photo-1581094794329-c8112a89af12?auto=format&fit=crop&w=900&q=80",
  },
];

function getConditionClass(condition: EquipmentCondition): string {
  switch (condition) {
    case "New":
      return "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
    case "Like New":
      return "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300";
    case "Good":
      return "border-[#ffb700]/50 bg-[#ffb700]/20 text-[#7a5600] dark:text-[#ffb700]";
    case "Fair":
    default:
      return "border-[#b7555a]/35 bg-[#b7555a]/10 text-[#b7555a] dark:text-[#ff9aa0]";
  }
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function FeaturedEquipment() {
  return (
    <section aria-labelledby="featured-equipment-heading" className="py-14 md:py-20">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-[#ffb700]"
            />
            Featured Equipment
          </span>
          <h2
            id="featured-equipment-heading"
            className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
          >
            Gear ready for your next project
          </h2>
          <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
            Explore six approved listings from verified owners, with transparent
            rental pricing and flexible periods.
          </p>
        </div>

        <Link
          href="/equipments"
          className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-[#d9d9d9] bg-white px-4 py-2 text-sm font-semibold text-[#000000] transition-colors hover:border-[#b7555a] hover:text-[#b7555a] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white"
        >
          View all equipment
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURED_EQUIPMENTS.map((item) => (
          <article
            key={item.id}
            className="group flex flex-col overflow-hidden rounded-3xl border border-[#d9d9d9] bg-white shadow-xs transition-shadow hover:shadow-lg hover:shadow-black/5 dark:border-white/15 dark:bg-[#1e1e1e]"
          >
            <div
              role="img"
              aria-label={`${item.title} — ${item.category}`}
              className="relative aspect-[16/10] w-full bg-gradient-to-br from-[#b7555a]/25 via-[#ffb700]/15 to-[#d9d9d9]/40 bg-cover bg-center dark:from-[#b7555a]/25 dark:via-[#ffb700]/10 dark:to-[#1e1e1e]"
              style={{ backgroundImage: `url(${item.image})` }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d]/60 via-transparent to-transparent"
              />

              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0d0d0d]/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                <Wrench className="size-3" aria-hidden="true" />
                {item.category}
              </span>

              <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/85 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                <BadgeCheck className="size-3" aria-hidden="true" />
                Approved
              </span>

              <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                <span
                  aria-hidden="true"
                  className="flex size-7 items-center justify-center rounded-full bg-[#b7555a] text-[10px] font-bold text-white ring-2 ring-white/30"
                >
                  {getInitials(item.owner)}
                </span>
                {item.owner}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-4 p-5">
              <div className="space-y-1.5">
                <h3 className="text-base font-bold text-[#000000] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-[#979797]">{item.description}</p>
              </div>

              <div className="flex items-end justify-between gap-3 border-t border-[#d9d9d9]/70 pt-4 dark:border-white/10">
                <div>
                  <p className="text-xl font-bold tracking-tight text-[#000000] dark:text-white">
                    {item.price}
                    <span className="ml-1 text-xs font-medium text-[#979797]">
                      / {item.rentalType}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[#979797]">
                    {item.available} available
                  </p>
                </div>

                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    getConditionClass(item.condition)
                  )}
                >
                  <Sparkles className="size-3" aria-hidden="true" />
                  {item.condition}
                </span>
              </div>

              <Link
                href="/equipments"
                className="mt-auto inline-flex items-center justify-between rounded-xl border border-[#d9d9d9] px-3.5 py-2 text-xs font-semibold text-[#000000] transition-colors group-hover:border-[#b7555a] group-hover:text-[#b7555a] dark:border-white/15 dark:text-white"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin
                    className="size-3.5 text-[#b7555a]"
                    aria-hidden="true"
                  />
                  View listing
                </span>
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default FeaturedEquipment;
