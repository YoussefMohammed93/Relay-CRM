import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

import { requireUser } from "@/lib/auth/session";
import { contactFormOptions, listContacts, type ContactFilters } from "@/lib/queries/contact";
import { readPageRequest } from "@/lib/pagination";
import { PagedList } from "@/components/ui/pager";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { ContactsToolbar } from "@/components/contacts/contacts-toolbar";
import { ContactDialog } from "@/components/contacts/contact-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getCurrency } from "@/lib/workspace";
import { formatMoney, initials, timeAgo } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contacts",
  description: "The people in the workspace, with their company, title, source and open deals.",
  path: "/contacts",
});

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  owner?: string;
  company?: string;
  source?: string;
  sort?: string;
  page?: string;
  perPage?: string;
}>;

export default async function ContactsPage({ searchParams }: { searchParams: SearchParams }) {
  const currency = await getCurrency();
  const user = await requireUser();
  const params = await searchParams;
  const request = readPageRequest(params);

  const filters: ContactFilters = {
    q: params.q,
    ownerId: params.owner,
    companyId: params.company,
    source: params.source,
    sort: (params.sort as ContactFilters["sort"]) ?? "name",
  };

  const [{ owners, companies }, result] = await Promise.all([
    contactFormOptions(),
    listContacts(filters, request),
  ]);
  const contacts = result.items;

  const filtered = Boolean(params.q || params.owner || params.company || params.source);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Contacts"
        subtitle="People, the company they belong to, the deals they touch."
        action={
          <ContactDialog
            owners={owners}
            companies={companies}
            defaultOwnerId={owners.some((o) => o.id === user.id) ? user.id : owners[0]?.id}
            trigger={<Button className="h-9 px-4">New contact</Button>}
          />
        }
      />

      <ContactsToolbar owners={owners} companies={companies} />

      {contacts.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No contacts match those filters"
            body="Clear the search or pick a different owner or company. Filters live in the URL, so this view is shareable as it stands."
            action={
              <Button variant="outline" size="sm" render={<Link href="/contacts" />}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No contacts yet"
            body="Add the first person and their company, deals and activity will collect here."
            action={
              <ContactDialog
                owners={owners}
                companies={companies}
                defaultOwnerId={owners.some((o) => o.id === user.id) ? user.id : owners[0]?.id}
                trigger={<Button className="h-9 px-4">New contact</Button>}
              />
            }
          />
        )
      ) : (
        <PagedList
          total={result.total}
          page={result.page}
          pageSize={result.pageSize}
          pageCount={result.pageCount}
          firstRow={result.firstRow}
          lastRow={result.lastRow}
          noun="contacts"
        >
        <div className="flex flex-col gap-2 sm:hidden">
          {contacts.map((contact) => (
            <Link
              key={contact.id}
              href={`/contacts/${contact.id}`}
              className="surface block rounded-2xl border border-relay-card-border px-4 py-3 transition-colors active:bg-relay-raised-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-9 shrink-0">
                    <AvatarFallback className="text-[11px]">
                      {initials(`${contact.firstName} ${contact.lastName}`)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-relay-text-1">
                      {contact.firstName} {contact.lastName}
                    </p>
                    <p className="truncate text-[12px] text-relay-text-3">{contact.email}</p>
                  </div>
                </div>
                <span className="shrink-0 text-[13px] tabular-nums text-relay-text-1">
                  {formatMoney(contact.openPipeline, currency)}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-[11.5px] text-relay-text-3">
                <span className="truncate">{contact.companyName ?? "No company"}</span>
                <span aria-hidden className="text-relay-text-3/60">·</span>
                <span className="shrink-0">
                  {contact.openDeals} open {contact.openDeals === 1 ? "deal" : "deals"}
                </span>
                <span aria-hidden className="text-relay-text-3/60">·</span>
                <span className="shrink-0">{timeAgo(contact.lastActivity)}</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="surface hidden overflow-hidden rounded-2xl border border-relay-card-border sm:block">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-relay-hairline text-left text-[11px] uppercase tracking-[0.12em] text-relay-text-3">
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Company</th>
                <th className="px-4 py-3 font-medium text-right">Open deals</th>
                <th className="px-4 py-3 font-medium text-right">Pipeline</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">Owner</th>
                <th className="hidden px-4 py-3 font-medium lg:table-cell">Last activity</th>
                <th className="hidden w-10 px-2 py-3 sm:table-cell" />
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => (
                <tr
                  key={contact.id}
                  className="relative cursor-pointer border-b border-relay-hairline-soft transition-colors last:border-0 hover:bg-relay-raised-hover"
                >
                  <td className="px-3 py-3 sm:px-4">
                    <Link href={`/contacts/${contact.id}`} className="group flex items-center gap-3 after:absolute after:inset-0 after:content-['']">
                      <Avatar className="size-8 shrink-0">
                        <AvatarFallback className="text-[11px]">
                          {initials(`${contact.firstName} ${contact.lastName}`)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate font-medium text-relay-text-1 group-hover:text-relay-text-1">
                          {contact.firstName} {contact.lastName}
                        </span>
                        <span className="truncate text-[12px] text-relay-text-3">{contact.email}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 text-relay-text-2 md:table-cell">
                    {contact.companyId ? (
                      <Link href={`/companies/${contact.companyId}`} className="relative z-10 hover:text-relay-text-1">
                        {contact.companyName}
                      </Link>
                    ) : (
                      <span className="text-relay-text-3">—</span>
                    )}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-relay-text-2 sm:px-4">
                    {contact.openDeals}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-relay-text-1 sm:px-4">
                    {formatMoney(contact.openPipeline, currency)}
                  </td>
                  <td className="hidden px-4 py-3 lg:table-cell">
                    <span className="flex items-center gap-2 text-relay-text-2">
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px]">
                          {initials(contact.ownerName ?? "—")}
                        </AvatarFallback>
                      </Avatar>
                      {contact.ownerName ?? "Unassigned"}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-relay-text-3 lg:table-cell">
                    {timeAgo(contact.lastActivity)}
                  </td>
                  <td className="hidden px-2 py-3 text-right sm:table-cell">
                    <Link href={`/contacts/${contact.id}`} aria-label={`Open ${contact.firstName}`}>
                      <ArrowRight size={14} className="text-relay-text-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </PagedList>
      )}
    </div>
  );
}
