"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Buildings,
  CheckSquare,
  DotsThree,
  EnvelopeSimple,
  GearSix,
  Kanban,
  SquaresFour,
  UsersThree,
} from "@phosphor-icons/react";

import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { popupSurface } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** Four sections that earn a slot, and everything else behind More. */
const SLOTS = [
  { href: "/dashboard", label: "Home", Icon: SquaresFour },
  { href: "/deals", label: "Deals", Icon: Kanban },
  { href: "/inbox", label: "Inbox", Icon: EnvelopeSimple },
  { href: "/tasks", label: "Tasks", Icon: CheckSquare },
] as const;

const MORE = [
  { href: "/companies", label: "Companies", Icon: Buildings },
  { href: "/contacts", label: "Contacts", Icon: UsersThree },
  { href: "/settings", label: "Settings", Icon: GearSix },
] as const;

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = React.useState(false);
  const moreActive = MORE.some((item) => isActive(pathname, item.href));

  // a link inside the sheet changes the route; close it once the path lands
  React.useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  const slotClass = (active: boolean) =>
    cn(
      "flex flex-1 flex-col items-center gap-1 rounded-xl py-1.5 text-[11px] transition-colors outline-none focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-relay-accent/60",
      active ? "bg-relay-nav-active text-relay-text-1" : "text-relay-text-3 hover:text-relay-text-2",
    );

  return (
    <>
      <nav className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex items-center justify-between rounded-2xl border border-relay-card-border px-2 py-2 shadow-[0_20px_44px_-22px_rgba(0,3,12,0.92)] lg:hidden">
        {SLOTS.map(({ href, label, Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              className={slotClass(active)}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={19} weight={active ? "fill" : "regular"} />
              {label}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-expanded={moreOpen}
          aria-haspopup="dialog"
          aria-current={moreActive ? "page" : undefined}
          className={cn(slotClass(moreActive), "cursor-pointer")}
        >
          <DotsThree size={19} weight={moreActive ? "fill" : "regular"} />
          More
        </button>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent
          side="bottom"
          showCloseButton={false}
          className="relay rounded-t-3xl border border-relay-card-border text-relay-text-1 lg:hidden"
          style={popupSurface}
        >
          <SheetTitle className="px-5 pb-2 pt-4 text-[11px] uppercase tracking-[0.14em] text-relay-text-3">
            More
          </SheetTitle>
          <div className="flex flex-col gap-1 px-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {MORE.map(({ href, label, Icon }) => {
              const active = isActive(pathname, href);
              return (
                <SheetClose
                  key={href}
                  render={
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors",
                        active
                          ? "bg-relay-nav-active text-relay-text-1"
                          : "text-relay-text-2 hover:bg-relay-raised-hover hover:text-white",
                      )}
                    />
                  }
                >
                  <Icon size={18} weight={active ? "fill" : "regular"} />
                  <span className="flex-1">{label}</span>
                  {active ? (
                    <span className="text-[11px] uppercase tracking-[0.08em] text-relay-text-3">Current</span>
                  ) : null}
                </SheetClose>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
