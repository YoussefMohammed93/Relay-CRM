import Link from "next/link";
import { ArrowUpRight, Buildings, CurrencyDollar, User } from "@phosphor-icons/react/dist/ssr";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatMoney, initials, timeAgo } from "@/lib/format";
import type { InboxMessage, MessageActivity } from "@/lib/queries/email";
import { MessageActions } from "@/components/inbox/message-actions";

const ACTIVITY_LABEL: Record<string, string> = {
  NOTE: "Note",
  CALL: "Call",
  EMAIL: "Email",
  MEETING: "Meeting",
  STAGE_CHANGE: "Stage change",
  TASK: "Task",
};

/** The message itself, whatever it is attached to, and the activity on that record. */
export function MessagePanel({
  message,
  activity,
  assignees,
  canAssign,
  currency,
}: {
  message: InboxMessage;
  activity: MessageActivity[];
  assignees: { id: string; name: string }[];
  canAssign: boolean;
  currency: string;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="surface rounded-3xl border border-relay-card-border p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Avatar className="size-10 shrink-0">
            <AvatarFallback className="text-[12px]">{initials(message.fromName)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14px] font-medium text-relay-text-1">{message.fromName}</p>
            <p className="truncate text-[12px] text-relay-text-3">{message.fromAddress}</p>
          </div>
          <span className="shrink-0 text-[11.5px] tabular-nums text-relay-text-3">{timeAgo(message.sentAt)}</span>
        </div>

        <h2 className="mt-4 text-[17px] font-semibold leading-snug text-relay-text-1">{message.subject}</h2>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-relay-text-3">
          <span>to {message.toAddress}</span>
          {message.handled ? <span className="text-relay-success">· Handled</span> : null}
          {message.assigneeName ? <span>· Assigned to {message.assigneeName}</span> : null}
        </div>

        <div className="mt-4 border-t border-relay-hairline-soft pt-4">
          <MessageActions
            key={message.id}
            id={message.id}
            handled={message.handled}
            assigneeId={message.assigneeId}
            assignees={assignees}
            dealId={message.deal?.id ?? null}
            dealTitle={message.deal?.title ?? null}
            subject={message.subject}
            canAssign={canAssign}
          />
        </div>

        <p className="mt-4 whitespace-pre-line text-[13.5px] leading-relaxed text-relay-text-2">{message.body}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {message.company ? (
          <Link
            href={`/companies/${message.company.id}`}
            className="surface flex items-center gap-3 rounded-2xl border border-relay-card-border px-3.5 py-3 transition-colors hover:bg-relay-raised-hover"
          >
            <Buildings size={17} className="shrink-0 text-relay-text-3" />
            <span className="min-w-0">
              <span className="block text-[10.5px] uppercase tracking-[0.12em] text-relay-text-3">Company</span>
              <span className="block truncate text-[13px] text-relay-text-1">{message.company.name}</span>
            </span>
            <ArrowUpRight size={14} className="ml-auto shrink-0 text-relay-text-3" />
          </Link>
        ) : null}

        {message.contact ? (
          <Link
            href={`/contacts/${message.contact.id}`}
            className="surface flex items-center gap-3 rounded-2xl border border-relay-card-border px-3.5 py-3 transition-colors hover:bg-relay-raised-hover"
          >
            <User size={17} className="shrink-0 text-relay-text-3" />
            <span className="min-w-0">
              <span className="block text-[10.5px] uppercase tracking-[0.12em] text-relay-text-3">Contact</span>
              <span className="block truncate text-[13px] text-relay-text-1">{message.contact.name}</span>
            </span>
            <ArrowUpRight size={14} className="ml-auto shrink-0 text-relay-text-3" />
          </Link>
        ) : null}

        {message.deal ? (
          <Link
            href={`/deals/${message.deal.id}`}
            className="surface flex items-center gap-3 rounded-2xl border border-relay-card-border px-3.5 py-3 transition-colors hover:bg-relay-raised-hover sm:col-span-2"
          >
            <CurrencyDollar size={17} className="shrink-0 text-relay-text-3" />
            <span className="min-w-0">
              <span className="block text-[10.5px] uppercase tracking-[0.12em] text-relay-text-3">
                Deal · {message.deal.stageName}
              </span>
              <span className="block truncate text-[13px] text-relay-text-1">{message.deal.title}</span>
            </span>
            <span className="ml-auto shrink-0 text-[12.5px] tabular-nums text-relay-text-2">
              {formatMoney(message.deal.amount, currency)}
            </span>
          </Link>
        ) : null}
      </div>

      <div className="surface rounded-2xl border border-relay-card-border p-4">
        <p className="text-[10.5px] uppercase tracking-[0.12em] text-relay-text-3">Activity</p>
        {activity.length === 0 ? (
          <p className="mt-2 text-[12.5px] text-relay-text-3">Nothing logged on this record yet.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2.5">
            {activity.map((entry) => (
              <li key={entry.id} className="flex items-start gap-2.5">
                <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-relay-accent/70" />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] text-relay-text-1">
                    {ACTIVITY_LABEL[entry.type] ?? entry.type}
                    {entry.subject ? ` · ${entry.subject}` : ""}
                  </p>
                  <p className="text-[11px] text-relay-text-3">
                    {entry.authorName ? `${entry.authorName} · ` : ""}
                    {timeAgo(entry.occurredAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
