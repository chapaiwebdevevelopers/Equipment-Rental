// "use client"
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Cpu,
  HardHat,
  Icon,
  Music,
  Tractor,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { EQUIPMENT_CATEGORIES } from "@/const/features";



export async function PopularCategories() {
  
  return (
    <section aria-labelledby="popular-categories-heading" className="py-14 md:py-20">
      <div className="max-w-2xl space-y-3">
        <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-[#ffb700]"
          />
          Popular Categories
        </span>
        <h2
          id="popular-categories-heading"
          className="text-3xl font-bold tracking-tight text-[#000000] sm:text-4xl dark:text-white"
        >
          Find equipment by category
        </h2>
        <p className="text-sm leading-relaxed text-[#979797] sm:text-base">
          Browse the most requested rental categories, from heavy construction
          machinery to event production gear.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {EQUIPMENT_CATEGORIES.map((category) => {
          

          return (
            <Link
              key={category}
              href={`/equipments?category=${encodeURIComponent(category)}`}
              className="group flex flex-col gap-4 rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#b7555a]/50 hover:shadow-lg hover:shadow-black/5 dark:border-white/15 dark:bg-[#1e1e1e]"
            >
              <span
                className={`flex size-12 items-center justify-center rounded-2xl ${category}`}
              >
                {/* <Icon className="size-6" aria-hidden="true" /> */}
              </span>

              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-[#000000] dark:text-white">
                  {category}
                </h3>
                <p className="text-sm leading-relaxed text-[#979797]">
                  {category}
                </p>
              </div>

              <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#b7555a]">
                Explore category
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default PopularCategories;
