"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Buildings,
  EnvelopeSimple,
  Kanban,
  SquaresFour,
  UsersThree,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Home", Icon: SquaresFour },
  { href: "/deals", label: "Deals", Icon: Kanban },
  { href: "/companies", label: "Companies", Icon: Buildings },
  { href: "/contacts", label: "Contacts", Icon: UsersThree },
  { href: "/inbox", label: "Inbox", Icon: EnvelopeSimple },
] as const;

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="glass border border-relay-card-border fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex items-center justify-between rounded-2xl bg-relay-surface/96 px-2 py-2 shadow-[0_20px_44px_-22px_rgba(0,3,12,0.92)] backdrop-blur-2xl lg:hidden">
      {NAV.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] transition-colors",
              active
                ? "bg-relay-nav-active text-relay-text-1"
                : "text-relay-text-3 hover:text-relay-text-2",
            )}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={19} weight={active ? "fill" : "regular"} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
