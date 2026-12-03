import type { Metadata } from "next";
import Image from "next/image";
import { ShieldCheck, Star, Wrench } from "lucide-react";

import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register | Equipment Rental",
  description:
    "Create your Equipment Rental account to rent tools, machinery, and pro gear.",
};

const REGISTER_EQUIPMENT_IMAGE =
  "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=85";

export default function RegisterPage() {
  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden py-10 md:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 mx-auto h-80 max-w-4xl bg-[radial-gradient(ellipse_at_top,_#ff3c002b_0%,_transparent_70%)] opacity-50 dark:opacity-25"
      />

      <div className="relative z-10 w-full">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Showcase panel */}
          <div className="relative hidden overflow-hidden rounded-3xl border border-[#d9d9d9] bg-[#0d0d0d] shadow-xl lg:col-span-6 lg:flex lg:min-h-[580px] lg:flex-col lg:justify-between dark:border-[#1e1e1e]">
            <Image
              src={REGISTER_EQUIPMENT_IMAGE}
              alt="Professional camera and lens gear available for equipment rental"
              fill
              preload
              sizes="50vw"
              className="object-cover opacity-80"
            />

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0d0d0d]/95 via-[#0d0d0d]/45 to-[#0d0d0d]/45"
            />

            <div className="relative z-10 flex items-center justify-between p-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#0d0d0d]/70 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                <Wrench
                  className="size-3.5 text-[#ffb700]"
                  aria-hidden="true"
                />
                Equipment Rental
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#0d0d0d]/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
                <Star
                  className="size-3.5 fill-[#ffb700] text-[#ffb700]"
                  aria-hidden="true"
                />
                4.9 Rated
              </span>
            </div>

            <div className="relative z-10 space-y-4 p-7 text-white">
              <h2 className="max-w-md text-3xl leading-tight font-bold tracking-tight">
                Start renting or listing pro equipment today.
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-white/80">
                Join renters and equipment owners accessing tools, heavy
                machinery, cameras, and event gear on flexible schedules.
              </p>

              <div className="flex items-center gap-2 pt-1 text-xs font-medium text-white/85">
                <ShieldCheck
                  className="size-4 text-[#ffb700]"
                  aria-hidden="true"
                />
                <span>Protected by Better Auth session security</span>
              </div>
            </div>
          </div>

          {/* Register form card */}
          <div className="flex items-center justify-center lg:col-span-6">
            <div className="w-full max-w-md rounded-3xl border border-[#d9d9d9] bg-white p-6 shadow-sm sm:p-8 dark:border-[#1e1e1e] dark:bg-[#1e1e1e]">
              <div className="mb-6 space-y-2">
                <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#b7555a] uppercase">
                  <span
                    aria-hidden="true"
                    className="h-0.5 w-6 rounded-full bg-[#b7555a]"
                  />
                  Create Account
                </span>
                <h1 className="text-2xl font-bold tracking-tight text-[#000000] sm:text-3xl dark:text-white">
                  Register for Equipment Rental
                </h1>
                <p className="text-sm text-[#979797]">
                  Fill in your details below to get started.
                </p>
              </div>

              <RegisterForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
