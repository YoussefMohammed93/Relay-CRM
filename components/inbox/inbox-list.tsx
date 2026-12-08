import Link from "next/link";
import { CheckCircle } from "@phosphor-icons/react/dist/ssr";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { initials, timeAgo } from "@/lib/format";
import type { InboxItem } from "@/lib/queries/email";

/**
 * One row shape for the phone and for the desktop column beside the message.
 * The whole row is the link, and the selected row keeps its highlight.
 */
export function InboxList({
  items,
  selectedId,
  search,
}: {
  items: InboxItem[];
  selectedId?: string;
  search?: string;
}) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item) => {
        const selected = item.id === selectedId;
        return (
          <li key={item.id}>
            <Link
              href={`/inbox/${item.id}${search ? `?${search}` : ""}`}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "block rounded-2xl border px-3.5 py-3 transition-colors",
                selected
                  ? "border-relay-accent/45 bg-relay-raised-hover"
                  : "border-relay-card-border bg-relay-raised/40 hover:border-relay-card-border hover:bg-relay-raised-hover",
              )}
            >
              <div className="flex items-start gap-3">
                <Avatar className="mt-0.5 size-8 shrink-0">
                  <AvatarFallback className="text-[10.5px]">{initials(item.fromName)}</AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p
                      className={cn(
                        "truncate text-[13px]",
                        item.read ? "font-medium text-relay-text-2" : "font-semibold text-relay-text-1",
                      )}
                    >
                      {item.fromName}
                    </p>
                    <span className="shrink-0 text-[11px] tabular-nums text-relay-text-3">
                      {timeAgo(item.sentAt)}
                    </span>
                  </div>

                  <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-relay-text-1">
                    {!item.read ? (
                      <span aria-label="Unread" className="size-1.5 shrink-0 rounded-full bg-relay-accent" />
                    ) : null}
                    <span className="truncate">{item.subject}</span>
                  </p>

                  <p className="mt-0.5 truncate text-[11.5px] text-relay-text-3">{item.snippet}</p>

                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-relay-text-3">
                    {item.companyName ? <span className="truncate">{item.companyName}</span> : null}
                    {item.dealTitle ? (
                      <>
                        <span aria-hidden className="text-relay-text-3/60">·</span>
                        <span className="truncate">{item.dealTitle}</span>
                      </>
                    ) : null}
                    {item.handled ? (
                      <span className="ml-auto flex shrink-0 items-center gap-1 text-relay-success">
                        <CheckCircle size={13} weight="fill" /> Handled
                      </span>
                    ) : item.assigneeName ? (
                      <span className="ml-auto shrink-0 truncate">{item.assigneeName}</span>
                    ) : null}
                  </div>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
