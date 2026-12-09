"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Desktop, Moon, Sun } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Desktop },
] as const;

/**
 * The one theme switch: it sits in Settings > Appearance and again inside the
 * account menu, so the same three choices read the same in both places.
 */
export function ThemeChoice({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className={cn(
        "flex items-center gap-1 rounded-2xl border border-relay-hairline bg-relay-raised/50 p-1.5",
        compact ? "w-full" : "w-fit max-w-full flex-wrap",
      )}
    >
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(value)}
            className={cn(
              "flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-[12.5px] font-medium transition-colors",
              compact ? "h-7 flex-1 px-1.5 text-[11.5px]" : "h-8 px-3",
              active
                ? "bg-relay-tab-active-bg text-relay-text-1 shadow-[0_1px_0_rgba(255,255,255,0.35)_inset]"
                : "text-relay-text-2 hover:bg-relay-raised hover:text-relay-text-1",
            )}
          >
            <Icon size={compact ? 13 : 15} weight={active ? "fill" : "regular"} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
