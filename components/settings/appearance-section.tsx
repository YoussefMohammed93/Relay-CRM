"use client";

import { SettingsSection } from "@/components/settings/section";
import { ThemeChoice } from "@/components/ui/theme-choice";

export function AppearanceSection() {
  return (
    <SettingsSection
      title="Appearance"
      description="Light, dark, or whatever the device is set to. The choice is remembered here, and a first visit starts from the system setting."
    >
      <ThemeChoice />
    </SettingsSection>
  );
}
