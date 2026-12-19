"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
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
      <Sun
        className="hidden size-4 text-[#ffb700] dark:block"
        aria-hidden="true"
      />
      <Moon className="block size-4 dark:hidden" aria-hidden="true" />
    </Button>
  );
}
