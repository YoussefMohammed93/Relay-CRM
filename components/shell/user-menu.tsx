"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { GearSix, SignOut } from "@phosphor-icons/react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { menuSurface } from "@/components/ui/field";
import { ThemeChoice } from "@/components/ui/theme-choice";
import { initials } from "@/lib/format";

export function UserMenu({
  name,
  email,
  role,
  avatarColor,
}: {
  name: string;
  email: string;
  role: string;
  avatarColor?: string;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Account menu"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-relay-hairline p-1 text-left transition-colors hover:border-relay-hairline hover:bg-relay-raised-hover hover:text-relay-text-1 md:py-1 md:pl-1 md:pr-2.5 transition-colors hover:bg-relay-raised-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-relay-accent/60"
          >
            <span
              className="grid size-7 place-items-center rounded-full bg-relay-accent-soft text-[11px] font-semibold text-relay-text-1"
              data-avatar={avatarColor ?? "slate"}
            >
              {initials(name)}
            </span>
            <span className="hidden max-w-[180px] truncate text-[12.5px] text-relay-text-2 md:block">{name}</span>
          </button>
        }
      />
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-64 rounded-2xl border p-0 text-relay-text-1"
        style={menuSurface}
      >
        <div className="flex items-center gap-3 px-3 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-relay-accent-soft text-[12px] font-semibold">
            {initials(name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-relay-text-1">{name}</p>
            <p className="truncate text-[11.5px] text-relay-text-3">{email}</p>
          </div>
          <span className="ml-auto rounded-md border border-relay-hairline px-1.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-relay-text-3">
            {role === "ADMIN" ? "Admin" : "Rep"}
          </span>
        </div>
        <DropdownMenuSeparator className="bg-relay-hairline-soft" />
        {/* the same three choices as Settings > Appearance, one click from any page */}
        <div className="px-3 pb-1 pt-2">
          <p className="mb-1.5 text-[10.5px] uppercase tracking-[0.1em] text-relay-text-3">Theme</p>
          <ThemeChoice compact />
        </div>
        <DropdownMenuSeparator className="bg-relay-hairline-soft" />
        <div className="p-1">
          <DropdownMenuItem
            render={<Link href="/settings" />}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-[13px] text-relay-text-2 data-[highlighted]:bg-relay-raised-hover data-[highlighted]:text-relay-text-1 [&_svg]:text-current"
          >
            <GearSix size={15} /> Settings
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => signOut({ redirectTo: "/login" })}
            className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-[13px] text-relay-text-2 data-[highlighted]:bg-relay-raised-hover data-[highlighted]:text-relay-text-1 [&_svg]:text-current"
          >
            <SignOut size={15} /> Sign out
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
