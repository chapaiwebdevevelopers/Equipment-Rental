import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Star, Wrench } from "lucide-react";

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const HERO_EQUIPMENT_IMAGE =
  "https://images.unsplash.com/photo-1680463990599-9d318aaecf71?auto=format&fit=crop&w=1400&q=85";

const EQUIPMENT_CATEGORIES = [
  "Heavy Machinery",
  "Power Tools",
  "Camera & Studio",
  "Generators",
  "Audio & Lighting",
];

const RENTER_AVATARS = [
  {
    src: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
    alt: "Equipment renter portrait 1",
    fallback: "AL",
  },
  {
    src: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=160&q=80",
    alt: "Equipment renter portrait 2",
    fallback: "MR",
  },
  {
    src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=160&q=80",
    alt: "Equipment renter portrait 3",
    fallback: "SK",
  },
  {
    src: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&q=80",
    alt: "Equipment renter portrait 4",
    fallback: "JD",
  },
];

export function Header() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden border-b border-[#0000001a] bg-white text-[#000000] dark:border-white/10 dark:bg-[#0d0d0d] dark:text-white"
    >
      {/* Subtle ambient palette wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-0 mx-auto h-96 max-w-5xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_68%)] opacity-55 dark:opacity-30"
      />

      <div className="relative z-10 py-12 md:py-16 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left column: eyebrow, primary headline, intro copy, CTA */}
          <div className="flex flex-col items-start gap-6 lg:col-span-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#d9d9d9] bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#000000] shadow-xs dark:border-[#1e1e1e] dark:bg-[#1e1e1e] dark:text-white">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[#ffb700]"
              />
              Pro Tools, Machinery &amp; Gear
            </span>

            <h1
              id="hero-heading"
              className="text-4xl leading-[1.06] font-bold tracking-tight text-[#000000] sm:text-5xl xl:text-[3.25rem] dark:text-white"
            >
              Find the{" "}
              <span className="text-[#b7555a] underline decoration-[#ffb700]/70 decoration-2 underline-offset-6">
                right equipment
              </span>{" "}
              for every job.
            </h1>

            <p className="max-w-md text-[15px] leading-7 text-[#666666] dark:text-[#a3a3a3]">
              From power tools and heavy machinery to cameras and event gear,
              rent reliable equipment built for performance and uptime.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/equipment"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "group h-11 rounded-full bg-[#b7555a] px-7 text-sm font-semibold text-white shadow-md shadow-[#b7555a]/25 transition-all hover:-translate-y-0.5 hover:bg-[#b7555a]/90"
                )}
              >
                Explore Equipment
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#666666] dark:text-[#a3a3a3]">
                <ShieldCheck
                  className="size-4 text-[#b7555a]"
                  aria-hidden="true"
                />
                <span>Inspected &amp; insured</span>
              </div>
            </div>
          </div>

          {/* Center column: elevated Unsplash equipment showcase */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-tr from-[#ff3c002b] via-transparent to-[#ffb700]/20 blur-2xl"
              />

              <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem] border border-[#d9d9d9] bg-[#d9d9d9]/30 shadow-xl shadow-black/10 lg:aspect-auto lg:h-[520px] dark:border-[#1e1e1e] dark:bg-[#1e1e1e]">
                <Image
                  src={HERO_EQUIPMENT_IMAGE}
                  alt="Heavy construction excavator equipment ready for rental"
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />

                {/* Bottom contrast scrim */}
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#0d0d0d]/85 via-[#0d0d0d]/35 to-transparent"
                />

                {/* Top rating badge */}
                <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#0d0d0d]/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                  <Star
                    className="size-3.5 fill-[#ffb700] text-[#ffb700]"
                    aria-hidden="true"
                  />
                  <span>4.9</span>
                </div>

                {/* Bottom floating equipment bar */}
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-[#0d0d0d]/75 px-4 py-3 text-white backdrop-blur-md">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#b7555a] text-white">
                      <Wrench className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        Jobsite &amp; Pro Gear
                      </p>
                      <p className="truncate text-xs text-white/75">
                        Daily, weekly &amp; project rentals
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#ffb700] px-2.5 py-1 text-[11px] font-semibold text-[#000000]">
                    Ready
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right column: catalog breadth, categories, and rolling rentals card */}
          <div className="flex flex-col justify-between gap-7 lg:col-span-3 lg:py-2">
            <div className="space-y-4">
              <span className="inline-flex size-10 items-center justify-center rounded-xl border border-[#d9d9d9] bg-[#ff3c002b]/40 text-[#b7555a] dark:border-[#1e1e1e] dark:bg-[#b7555a]/15">
                <Wrench className="size-5" aria-hidden="true" />
              </span>

              <h2 className="text-xl leading-snug font-semibold tracking-tight text-[#000000] sm:text-2xl dark:text-white">
                Rent tools and machinery with ease.
              </h2>

              <div aria-hidden="true" className="flex items-center gap-1.5">
                <span className="h-0.5 w-10 rounded-full bg-[#b7555a]" />
                <span className="size-1.5 rounded-full bg-[#ffb700]" />
              </div>

              <p className="text-sm leading-7 text-[#666666] dark:text-[#a3a3a3]">
                Browse a wide selection of equipment from verified owners with
                transparent pricing and instant availability.
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {EQUIPMENT_CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    href="/equipment"
                    className="rounded-full border border-[#d9d9d9] bg-white px-2.5 py-1 text-[11px] font-medium text-[#000000] transition-colors hover:border-[#b7555a] hover:text-[#b7555a] dark:border-[#1e1e1e] dark:bg-[#1e1e1e] dark:text-white/90"
                  >
                    {category}
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#d9d9d9] bg-white p-4 shadow-xs dark:border-[#1e1e1e] dark:bg-[#1e1e1e]">
              <div className="flex items-center justify-between gap-3">
                <AvatarGroup>
                  {RENTER_AVATARS.map((avatar) => (
                    <Avatar
                      key={avatar.src}
                      size="default"
                      className="ring-2 ring-white dark:ring-[#1e1e1e]"
                    >
                      <AvatarImage src={avatar.src} alt={avatar.alt} />
                      <AvatarFallback className="bg-[#b7555a]/15 text-xs font-medium text-[#b7555a]">
                        {avatar.fallback}
                      </AvatarFallback>
                    </Avatar>
                  ))}
                  <AvatarGroupCount className="bg-[#ffb700]/20 text-xs font-semibold text-[#000000] ring-2 ring-white dark:text-white dark:ring-[#1e1e1e]">
                    +
                  </AvatarGroupCount>
                </AvatarGroup>

                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="size-3 fill-[#ffb700] text-[#ffb700]"
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3.5 flex items-baseline gap-2 border-t border-[#d9d9d9]/70 pt-3 dark:border-white/10">
                <span className="text-2xl font-bold tracking-tight text-[#000000] dark:text-white">
                  300K
                </span>
                <span className="text-xs font-semibold tracking-wider text-[#979797] uppercase">
                  equipment rentals
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Header;
