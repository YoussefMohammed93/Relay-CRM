import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { assignableUsers, inboxCounts, listInbox, type InboxFilter } from "@/lib/queries/email";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { InboxToolbar } from "@/components/inbox/inbox-toolbar";
import { InboxList } from "@/components/inbox/inbox-list";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Inbox",
  description: "Inbound messages, ready to answer or to hand to the deal they belong to.",
  path: "/inbox",
});

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; filter?: string }>;

export default async function InboxPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const filter = (["all", "unread", "mine"] as const).includes(params.filter as InboxFilter)
    ? (params.filter as InboxFilter)
    : "all";

  const [items, counts] = await Promise.all([
    listInbox({ q: params.q, filter, viewerId: user.id }),
    inboxCounts(user.id),
  ]);

  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (filter !== "all") search.set("filter", filter);

  return (
    /* isolate: the message rows composite their own layers, and without this the
       sidebar's glass samples them instead of the app backdrop, so the sidebar
       reads duller here than on every other page. */
    <div className="isolate flex flex-col gap-5">
      <PageHeader
        title="Inbox"
        subtitle="Inbound mail, the records it belongs to, and what still needs an answer."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
        {/* min-w-0 keeps the nowrap preview lines from widening the track on a phone */}
        <div className="flex min-w-0 flex-col gap-3">
          <InboxToolbar counts={counts} />
          {items.length === 0 ? (
            <EmptyState
              title={params.q || filter !== "all" ? "Nothing matches that" : "No messages yet"}
              body={
                params.q || filter !== "all"
                  ? "Clear the search or switch back to All."
                  : "Inbound mail will collect here as it arrives."
              }
            />
          ) : (
            <InboxList items={items} search={search.toString()} />
          )}
        </div>

        <div className="hidden min-w-0 lg:block">
          <EmptyState
            title="Pick a message"
            body="The message opens here with the company, contact and deal it belongs to, and everything logged on them."
          />
        </div>
      </div>
    </div>
  );
}
