"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ShieldCheck } from "@phosphor-icons/react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FilterSelect } from "@/components/ui/filter-select";
import { SettingsSection } from "@/components/settings/section";
import { setMemberRole } from "@/lib/actions/settings";
import { initials } from "@/lib/format";
import type { TeamMember } from "@/lib/queries/settings";

const ROLES = [
  { value: "ADMIN", label: "Admin" },
  { value: "REP", label: "Member" },
];

export function TeamSection({
  members,
  viewerId,
  canManage,
}: {
  members: TeamMember[];
  viewerId: string;
  canManage: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [busy, setBusy] = React.useState<string | null>(null);

  const change = (member: TeamMember, role: string) => {
    setBusy(member.id);
    startTransition(async () => {
      const result = await setMemberRole(member.id, role === "ADMIN" ? "ADMIN" : "REP");
      setBusy(null);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(`${member.name} is now ${role === "ADMIN" ? "an admin" : "a member"}`);
      router.refresh();
    });
  };

  return (
    <SettingsSection
      title="Team"
      description="Admins can change anything. Members work their own records and cannot delete, reassign, edit the pipeline or manage the team."
    >
      <ul className="flex flex-col gap-2">
        {members.map((member) => (
          <li
            key={member.id}
            className="flex flex-wrap items-center gap-3 rounded-2xl border border-relay-card-border bg-relay-card-fill-md px-3 py-2.5 md:bg-transparent"
          >
            <Avatar className="size-8 shrink-0">
              <AvatarFallback className="text-[10.5px]">{initials(member.name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-relay-text-1">
                {member.name}
                {member.id === viewerId ? <span className="ml-1.5 text-[11px] text-relay-text-3">you</span> : null}
              </p>
              <p className="truncate text-[11.5px] text-relay-text-3">{member.email}</p>
            </div>
            <p className="hidden text-[11.5px] tabular-nums text-relay-text-3 sm:block">
              {member.deals} deals · {member.tasks} tasks
            </p>
            <div className="w-[132px] shrink-0">
              <FilterSelect
                ariaLabel={`Role for ${member.name}`}
                value={member.role}
                onChange={(role) => change(member, role)}
                options={ROLES}
                disabled={!canManage || (pending && busy === member.id)}
                className="h-8 w-full min-w-0 text-[12.5px]"
              />
            </div>
          </li>
        ))}
      </ul>
      <p className="flex items-start gap-2 rounded-xl border border-relay-hairline-soft bg-relay-raised px-3 py-2 text-[11.5px] leading-relaxed text-relay-text-2">
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-relay-text-3" />
        <span>
          The workspace always keeps at least one admin. The last admin cannot be made a member, and
          nobody can demote themselves, so there is never a team with no one able to manage it.
        </span>
      </p>
      {!canManage ? (
        <p className="text-[11.5px] text-relay-text-3">Only an admin can change a role.</p>
      ) : null}
    </SettingsSection>
  );
}
