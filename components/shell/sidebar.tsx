"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Buildings,
  CheckSquare,
  EnvelopeSimple,
  GearSix,
  Kanban,
  SquaresFour,
  UsersThree,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", label: "Dashboard", Icon: SquaresFour },
  { href: "/deals", label: "Deals", Icon: Kanban },
  { href: "/companies", label: "Companies", Icon: Buildings },
  { href: "/contacts", label: "Contacts", Icon: UsersThree },
  { href: "/inbox", label: "Inbox", Icon: EnvelopeSimple },
  { href: "/tasks", label: "Tasks", Icon: CheckSquare },
  { href: "/settings", label: "Settings", Icon: GearSix },
] as const;

export function Sidebar({ unread = 0 }: { unread?: number }) {
  const pathname = usePathname();

  return (
    <nav id="app-sidebar" className="glass-fill hidden h-full w-[236px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-relay-hairline p-3 lg:flex">
      <div className="px-3 pb-4 pt-3">
        {/* the wordmark is drawn white for the dark field and navy for the light one */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/relay-logo-on-dark.svg"
          alt="Relay"
          width={104}
          height={29}
          className="hidden h-[29px] w-[104px] dark:block"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/relay-logo-on-light.svg"
          alt="Relay"
          width={104}
          height={29}
          className="h-[29px] w-[104px] dark:hidden"
        />
        <p className="mt-2.5 text-[11px] uppercase tracking-[0.14em] text-relay-text-3">
          Sales workspace
        </p>
      </div>
      {NAV.map(({ href, label, Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors outline-none focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-relay-accent/60",
              active
                ? "bg-relay-nav-active-bg text-relay-nav-active-text"
                : "text-relay-text-2 hover:bg-relay-raised hover:text-relay-text-1",
            )}
          >
            <Icon size={17} weight={active ? "fill" : "regular"} />
            <span className="flex-1">{label}</span>
            {href === "/inbox" && unread > 0 ? (
              <span className="rounded-full bg-relay-accent-strong px-1.5 py-0.5 text-[11px] font-semibold text-white">
                {unread}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
