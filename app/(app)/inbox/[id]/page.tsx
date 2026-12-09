import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CaretLeft } from "@phosphor-icons/react/dist/ssr";

import { requireUser } from "@/lib/auth/session";
import { getCurrency } from "@/lib/workspace";
import {
  assignableUsers,
  getMessage,
  inboxCounts,
  listInbox,
  messageActivity,
  type InboxFilter,
} from "@/lib/queries/email";
import { InboxToolbar } from "@/components/inbox/inbox-toolbar";
import { InboxList } from "@/components/inbox/inbox-list";
import { MessagePanel } from "@/components/inbox/message-panel";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Message",
  description: "One message, with the contact, company and deal it belongs to.",
});

export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;
type SearchParams = Promise<{ q?: string; filter?: string }>;

export default async function MessagePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const currency = await getCurrency();
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;

  const message = await getMessage(id);
  if (!message) notFound();

  const filter = (["all", "unread", "mine"] as const).includes(query.filter as InboxFilter)
    ? (query.filter as InboxFilter)
    : "all";

  const [items, counts, activity, assignees] = await Promise.all([
    listInbox({ q: query.q, filter, viewerId: user.id }),
    inboxCounts(user.id),
    messageActivity(message),
    assignableUsers(),
  ]);

  const search = new URLSearchParams();
  if (query.q) search.set("q", query.q);
  if (filter !== "all") search.set("filter", filter);

  // The demo account sees every control the admin sees; the guard refuses the
  // write on submit rather than hiding the button. So this mirrors the role
  // matrix only, and never the demo flag.
  const canAssign = user.role === "ADMIN";

  return (
    /* isolate for the same reason as the list page: the rows' layers must not
       become the backdrop the sidebar's glass samples. */
    <div className="isolate grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
      <div className="hidden min-w-0 flex-col gap-3 lg:flex">
        <InboxToolbar counts={counts} />
        <InboxList items={items} selectedId={message.id} search={search.toString()} />
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <Link
          href={`/inbox${search.toString() ? `?${search.toString()}` : ""}`}
          className="inline-flex w-fit items-center gap-1.5 rounded-xl px-1 py-1 text-[12.5px] font-medium text-relay-text-2 transition-colors hover:text-relay-text-1 lg:hidden"
        >
          <CaretLeft size={14} /> Inbox
        </Link>
        <MessagePanel message={message} activity={activity} assignees={assignees} canAssign={canAssign} currency={currency} />
      </div>
    </div>
  );
}
