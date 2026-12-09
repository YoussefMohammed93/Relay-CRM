"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Desktop, Moon, Sun } from "@phosphor-icons/react";

import { SettingsSection } from "@/components/settings/section";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Desktop },
] as const;

export function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <SettingsSection
      title="Appearance"
      description="Light, dark, or whatever the device is set to. The choice is remembered here, and a first visit starts from the system setting."
    >
      <div
        role="radiogroup"
        aria-label="Theme"
        className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-2xl border border-relay-hairline bg-relay-raised/50 p-1.5"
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
                "flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 text-[12.5px] font-medium transition-colors",
                active
                  ? "bg-relay-raised-hover text-relay-text-1"
                  : "text-relay-text-2 hover:bg-relay-raised hover:text-relay-text-1",
              )}
            >
              <Icon size={15} weight={active ? "fill" : "regular"} />
              {label}
            </button>
          );
        })}
      </div>
    </SettingsSection>
  );
}
