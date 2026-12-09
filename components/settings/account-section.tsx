"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, inputClass, secondaryButtonClass } from "@/components/ui/field";
import { SettingsSection } from "@/components/settings/section";
import { changePassword, updateProfile } from "@/lib/actions/settings";

export function AccountSection({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [profile, setProfile] = React.useState({ name, email });
  const [profileErrors, setProfileErrors] = React.useState<Record<string, string>>({});
  const [password, setPassword] = React.useState({ current: "", next: "", confirm: "" });
  const [passwordErrors, setPasswordErrors] = React.useState<Record<string, string>>({});
  const [savingProfile, startProfile] = React.useTransition();
  const [savingPassword, startPassword] = React.useTransition();

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    setProfileErrors({});
    startProfile(async () => {
      const result = await updateProfile(profile);
      if (!result.ok) {
        setProfileErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        return;
      }
      toast.success("Account updated");
      router.refresh();
    });
  };

  const savePassword = (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordErrors({});
    startPassword(async () => {
      const result = await changePassword(password);
      if (!result.ok) {
        setPasswordErrors(result.fieldErrors ?? {});
        toast.error(result.error);
        return;
      }
      setPassword({ current: "", next: "", confirm: "" });
      toast.success("Password changed");
    });
  };

  return (
    <SettingsSection
      title="Account"
      description="The name and email on your sign-in, and the password you use to get in."
    >
      <form onSubmit={saveProfile} className="flex flex-col gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name" htmlFor="account-name" error={profileErrors.name}>
            <input
              id="account-name"
              className={inputClass}
              value={profile.name}
              onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))}
              autoComplete="name"
            />
          </Field>
          <Field label="Email" htmlFor="account-email" error={profileErrors.email}>
            <input
              id="account-email"
              type="email"
              className={inputClass}
              value={profile.email}
              onChange={(event) => setProfile((current) => ({ ...current, email: event.target.value }))}
              autoComplete="email"
            />
          </Field>
        </div>
        <div>
          <Button type="submit" size="sm" disabled={savingProfile}>
            {savingProfile ? "Saving" : "Save account"}
          </Button>
        </div>
      </form>

      <form onSubmit={savePassword} className="flex flex-col gap-3 border-t border-relay-hairline-soft pt-4">
        <p className="text-[12.5px] text-relay-text-3">Change the password you sign in with.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Current password" htmlFor="account-current" error={passwordErrors.current}>
            <input
              id="account-current"
              type="password"
              className={inputClass}
              value={password.current}
              onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))}
              autoComplete="current-password"
            />
          </Field>
          <Field label="New password" htmlFor="account-next" error={passwordErrors.next}>
            <input
              id="account-next"
              type="password"
              className={inputClass}
              value={password.next}
              onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))}
              autoComplete="new-password"
            />
          </Field>
          <Field label="Repeat new password" htmlFor="account-confirm" error={passwordErrors.confirm}>
            <input
              id="account-confirm"
              type="password"
              className={inputClass}
              value={password.confirm}
              onChange={(event) => setPassword((current) => ({ ...current, confirm: event.target.value }))}
              autoComplete="new-password"
            />
          </Field>
        </div>
        <div>
          <Button type="submit" size="sm" className={secondaryButtonClass} disabled={savingPassword}>
            {savingPassword ? "Changing" : "Change password"}
          </Button>
        </div>
      </form>
    </SettingsSection>
  );
}
