"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Navbar
 *
 * Layout follows the saved Figma reference (`design/...fig`):
 *   logo + website name (left) · menu links (center) · auth actions (right) · responsive
 * Colors use the extracted combination from `design/PALETTE.md`:
 *   ink #000000 · surface #ffffff · border #d9d9d9 · primary accent #b7555a · accent #ffb700 · muted #979797
 *
 * Menu items match the Equipment Rental Platform spec.
 */

const siteName = "Equipment Rental";

// Always-visible links (from provided text). Optional extras marked below.
const navLinks = [
    { href: "/", label: "Home" },
    { href: "/equipment", label: "All Equipment" }, // "All Equipment" page (public)
    { href: "/about", label: "About Us" }, // optional per spec
    { href: "/contact", label: "Contact Us" }, // optional per spec
    { href: "/how-it-works", label: "How it works" }, // optional per spec
];

// shadcn/ui Button; palette accent kept via Tailwind (no custom CSS).
const accentBtn = "bg-[#b7555a] text-white hover:bg-[#b7555a]/90";
const outlineAccentBtn = "border-[#b7555a] text-[#b7555a] hover:bg-[#b7555a]/10";

function Logo() {
    return (
        <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-[#000000] dark:text-white"
            aria-label={`${siteName} home`}
        >
            {/* simple original mark; replace with <Image> logo later */}
            <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-md bg-[#b7555a] text-white"
            >
                <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    {/* wrench = equipment */}
                    <path d="M14.7 6.3a4 4 0 0 0-5-5L7.4 3.6a4 4 0 0 0 5 5l7.1 7.1a2.1 2.1 0 0 1-3 3l-7.1-7.1a4 4 0 0 0-5-5L4 10.7a4 4 0 0 0 5 5l.3-.3" />
                </svg>
            </span>
            <span className="text-lg">{siteName}</span>
            {/* subtle accent dot */}
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#ffb700]" />
        </Link>
    );
}

function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();

    return (
        <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            title="Toggle theme (D)"
            className="h-9 w-9 rounded-md border-[#d9d9d9] bg-white text-[#000000] hover:border-[#b7555a] hover:bg-[#d9d9d9]/30 hover:text-[#b7555a] dark:border-white/15 dark:bg-[#1e1e1e] dark:text-white dark:hover:border-[#b7555a] dark:hover:bg-white/10"
        >
            <Sun className="hidden size-4 text-[#ffb700] dark:block" aria-hidden="true" />
            <Moon className="block size-4 dark:hidden" aria-hidden="true" />
        </Button>
    );
}

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Better Auth session. `isPending` avoids flashing logged-out UI on reload.
    const { data: session, isPending } = authClient.useSession();
    const isLoggedIn = Boolean(session?.user);
    // Role is stored on the user (customer | owner | admin); dashboard routes by role server-side.
    const role = session?.user?.role;

    async function handleLogout() {
        setMobileOpen(false);
        await authClient.signOut();
        router.refresh(); // re-render auth-dependent UI; no redirect-to-login on reload
    }

    const isActive = (href: string) =>
        href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

    const linkClass = (href: string) =>
        [
            "rounded-md px-3 py-2 text-sm font-medium transition-colors",
            isActive(href)
                ? "text-[#b7555a]"
                : "text-[#000000] hover:text-[#b7555a] hover:bg-[#d9d9d9]/40 dark:text-white/90 dark:hover:text-[#b7555a] dark:hover:bg-white/10",
        ].join(" ");

    const authArea = (
        <div className="flex items-center gap-2">
            {isPending ? (
                // neutral skeleton while session rehydrates (prevents login flash on reload)
                <div className="flex items-center gap-2" aria-hidden="true">
                    <span className="h-9 w-16 animate-pulse rounded-md bg-[#d9d9d9]/60" />
                    <span className="h-9 w-20 animate-pulse rounded-md bg-[#d9d9d9]/60" />
                </div>
            ) : isLoggedIn ? (
                <>
                    {/* Dashboard (if logged in); routes by role */}
                    <Link
                        href="/dashboard"
                        onClick={() => setMobileOpen(false)}
                        data-role={role}
                        className={cn(buttonVariants({ size: "sm" }), accentBtn)}
                    >
                        Dashboard
                    </Link>
                    {/* Logout (if logged in) */}
                    <Button type="button" size="sm" variant="outline" className={outlineAccentBtn} onClick={handleLogout}>
                        Logout
                    </Button>
                </>
            ) : (
                <>
                    {/* Login */}
                    <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className={cn(buttonVariants({ variant: "outline", size: "sm" }), outlineAccentBtn)}
                    >
                        Login
                    </Link>
                    {/* Register */}
                    <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                        className={cn(buttonVariants({ size: "sm" }), accentBtn)}
                    >
                        Register
                    </Link>
                </>
            )}
        </div>
    );

    return (
        <header className="sticky top-0 z-50 w-full border-b border-[#d9d9d9] bg-white/90 backdrop-blur dark:border-white/10 dark:bg-[#0d0d0d]/90">
            <nav
                aria-label="Main"
                className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
            >
                <Logo />

                {/* Desktop menu */}
                <ul className="hidden items-center gap-1 lg:flex">
                    {navLinks.map((item) => (
                        <li key={item.href}>
                            <Link href={item.href} className={linkClass(item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                <div className="hidden items-center gap-3 lg:flex">
                    <ThemeToggle />
                    {authArea}
                </div>

                {/* Mobile actions */}
                <div className="flex items-center gap-2 lg:hidden">
                    <ThemeToggle />
                    <button
                        type="button"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#d9d9d9] text-[#000000] dark:border-white/15 dark:text-white"
                        aria-label={mobileOpen ? "Close menu" : "Open menu"}
                        aria-expanded={mobileOpen}
                        aria-controls="mobile-menu"
                        onClick={() => setMobileOpen((v) => !v)}
                    >
                        {mobileOpen ? (
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                                <path d="M3 6h18M3 12h18M3 18h18" />
                            </svg>
                        )}
                    </button>
                </div>
            </nav>

            {/* Mobile menu */}
            {mobileOpen && (
                <div id="mobile-menu" className="border-t border-[#d9d9d9] bg-white px-4 py-4 lg:hidden dark:border-white/10 dark:bg-[#0d0d0d]">
                    <ul className="flex flex-col gap-1">
                        {navLinks.map((item) => (
                            <li key={item.href}>
                                <Link
                                    href={item.href}
                                    className={linkClass(item.href) + " block"}
                                    aria-current={isActive(item.href) ? "page" : undefined}
                                    onClick={() => setMobileOpen(false)}
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-4 border-t border-[#d9d9d9] pt-4 dark:border-white/10">{authArea}</div>
                </div>
            )}
        </header>
    );
}
