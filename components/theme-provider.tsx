"use client";

import { ThemeProvider as NextThemes } from "next-themes";

/** Light, dark or the system setting. The choice is stored in the browser, so a
 *  reload keeps it, and a first visit starts from the system preference. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="relay-theme"
    >
      {children}
    </NextThemes>
  );
}
