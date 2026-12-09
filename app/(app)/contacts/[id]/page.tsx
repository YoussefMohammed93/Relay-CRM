import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, EnvelopeSimple, Phone, Plus } from "@phosphor-icons/react/dist/ssr";

import { requireUser } from "@/lib/auth/session";
import { deniedReason } from "@/lib/auth/can";
import { contactFormOptions, getContactDetail } from "@/lib/queries/contact";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { tabBadgeClass } from "@/components/ui/field";
import { ContactDialog } from "@/components/contacts/contact-dialog";
import { ContactArchiveButton } from "@/components/contacts/contact-archive";
import { DealDialog } from "@/components/deals/deal-dialog";
import { getCurrency } from "@/lib/workspace";
import { formatMoney, formatDate, initials, timeAgo } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "One contact: their company, deals and activity.",
});

export const dynamic = "force-dynamic";

const SOURCE_LABEL: Record<string, string> = {
  INBOUND: "Inbound",
  REFERRAL: "Referral",
  OUTBOUND: "Outbound",
  EVENT: "Event",
  OTHER: "Other",
};

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currency = await getCurrency();
  const { id } = await params;
  const user = await requireUser();
  const contact = await getContactDetail(id);
  if (!contact) notFound();

  const { owners, companies, stages } = await contactFormOptions();
  const actor = { id: user.id, role: user.role, isDemo: user.isDemo };
  const archiveDenied = deniedReason(actor, "contact:archive");
  const editDenied = deniedReason(actor, "contact:update");
  const dealDenied = deniedReason(actor, "deal:create");

  const fullName = `${contact.firstName} ${contact.lastName}`;
  const lastTouch = contact.activities[0]?.occurredAt ?? null;
  const dealEntry = (label: string, className?: string) => (
    <DealDialog
      companies={companies}
      contacts={[{ id: contact.id, name: fullName, companyId: contact.companyId }]}
      stages={stages}
      owners={owners}
      defaults={{ companyId: contact.companyId ?? undefined, contactId: contact.id }}
      trigger={
        <Button
          variant="outline"
          size="sm"
          className={className}
          disabled={Boolean(dealDenied)}
          title={dealDenied ?? undefined}
        >
          <Plus size={13} /> {label}
        </Button>
      }
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/contacts"
        className="flex w-fit items-center gap-1.5 text-[12.5px] text-relay-text-3 transition-colors hover:text-relay-text-1"
      >
        <ArrowLeft size={13} /> Contacts
      </Link>

      <header className="glass border border-relay-card-border rounded-2xl px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Avatar className="size-12 shrink-0">
              <AvatarFallback className="text-base">{initials(fullName)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-semibold tracking-tight text-relay-text-1">{fullName}</h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-relay-text-3">
                {contact.title ? <span>{contact.title}</span> : null}
                {contact.company ? (
                  <Link
                    href={`/companies/${contact.company.id}`}
                    className="flex items-center gap-1 text-relay-accent hover:underline"
                  >
                    {contact.company.name}
                    <ArrowUpRight size={12} />
                  </Link>
                ) : (
                  <span>No company</span>
                )}
                {contact.source ? <span>· {SOURCE_LABEL[contact.source] ?? contact.source}</span> : null}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px]">
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-1.5 text-relay-text-2 hover:text-relay-text-1"
                >
                  <EnvelopeSimple size={14} className="text-relay-text-3" />
                  {contact.email}
                </a>
                {contact.phone ? (
                  <a
                    href={`tel:${contact.phone}`}
                    className="flex items-center gap-1.5 text-relay-text-2 hover:text-relay-text-1"
                  >
                    <Phone size={14} className="text-relay-text-3" />
                    {contact.phone}
                  </a>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:items-end">
            <span className="flex w-fit items-center gap-2 rounded-xl border border-relay-hairline px-2.5 py-1.5 text-[12.5px] text-relay-text-2 sm:w-auto">
              <Avatar className="size-5">
                <AvatarFallback className="text-[9px]">
                  {initials(contact.owner?.name ?? "Unassigned")}
                </AvatarFallback>
              </Avatar>
              {contact.owner?.name ?? "Unassigned"}
            </span>
            <div className="flex w-full items-center gap-2 sm:w-auto">
            {dealEntry("New deal", "flex-1 justify-center sm:flex-none")}
            <ContactDialog
              owners={owners}
              companies={companies}
              contact={{
                id: contact.id,
                firstName: contact.firstName,
                lastName: contact.lastName,
                email: contact.email,
                phone: contact.phone ?? "",
                title: contact.title ?? "",
                companyId: contact.companyId ?? "",
                ownerId: contact.ownerId,
                source: contact.source,
              }}
              trigger={
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-center sm:flex-none"
                  disabled={Boolean(editDenied)}
                  title={editDenied ?? undefined}
                >
                  Edit
                </Button>
              }
            />
            <ContactArchiveButton
              id={contact.id}
              name={fullName}
              disabledReason={archiveDenied}
              className="flex-1 justify-center sm:flex-none"
            />
            </div>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-relay-hairline pt-4 sm:grid-cols-4">
          {[
            {
              label: "Open pipeline",
              value: formatMoney(contact.stats.openPipeline, currency),
              sub: `${contact.stats.openCount} open`,
            },
            { label: "Won to date", value: formatMoney(contact.stats.won, currency), sub: `${contact.stats.wonCount} closed` },
            { label: "Deals", value: String(contact.deals.length), sub: "all time" },
            { label: "Last touch", value: timeAgo(lastTouch), sub: `${contact.activities.length} logged` },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col gap-0.5">
              <dt className="text-[11px] uppercase tracking-[0.12em] text-relay-text-3">{stat.label}</dt>
              <dd className="text-lg font-semibold tabular-nums text-relay-text-1">{stat.value}</dd>
              <span className="text-[11.5px] text-relay-text-3">{stat.sub}</span>
            </div>
          ))}
        </dl>
      </header>

      <Tabs defaultValue="deals">
        <TabsList>
          <TabsTrigger value="deals">
            Deals <span className={tabBadgeClass}>{contact.deals.length}</span>
          </TabsTrigger>
          <TabsTrigger value="activity">
            Activity <span className={tabBadgeClass}>{contact.activities.length}</span>
          </TabsTrigger>
          <TabsTrigger value="emails">
            Emails <span className={tabBadgeClass}>{contact.emails.length}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="deals" className="mt-4">
          {contact.deals.length === 0 ? (
            <div className="glass border border-relay-card-border rounded-2xl px-5 py-8 text-center">
              <p className="text-sm font-medium text-relay-text-1">No deals for {contact.firstName} yet</p>
              <p className="mt-1 text-[12.5px] text-relay-text-3">
                A deal carries the amount, the stage and the close date for this relationship.
              </p>
              <div className="mt-4 flex justify-center">{dealEntry("New deal")}</div>
            </div>
          ) : (
            <div className="glass border border-relay-card-border overflow-hidden rounded-2xl">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-relay-hairline text-left text-[11px] uppercase tracking-[0.12em] text-relay-text-3">
                    <th className="px-4 py-3 font-medium">Deal</th>
                    <th className="hidden px-4 py-3 font-medium sm:table-cell">Stage</th>
                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                    <th className="hidden px-4 py-3 font-medium md:table-cell">Close date</th>
                    <th className="hidden px-4 py-3 font-medium lg:table-cell">Last activity</th>
                  </tr>
                </thead>
                <tbody>
                  {contact.deals.map((deal) => (
                    <tr
                      key={deal.id}
                      className="border-b border-relay-hairline-soft last:border-0 hover:bg-relay-raised-hover"
                    >
                      <td className="px-4 py-3">
                        <span className="flex flex-col">
                          <span className="font-medium text-relay-text-1">{deal.title}</span>
                          <span className="text-[12px] text-relay-text-3">{deal.company.name}</span>
                        </span>
                      </td>
                      <td className="hidden px-4 py-3 sm:table-cell">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11.5px] ${
                            deal.stage.isWon
                              ? "border-relay-success/30 bg-relay-success/10 text-relay-success"
                              : deal.stage.isClosed
                                ? "border-relay-hairline text-relay-text-3"
                                : "border-relay-hairline bg-relay-raised text-relay-text-2"
                          }`}
                        >
                          {deal.stage.name}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-relay-text-1">
                        {formatMoney(Number(deal.amount), currency)}
                      </td>
                      <td className="hidden px-4 py-3 text-relay-text-3 md:table-cell">
                        {deal.closeDate ? formatDate(deal.closeDate) : "—"}
                      </td>
                      <td className="hidden px-4 py-3 text-relay-text-3 lg:table-cell">
                        {timeAgo(deal.lastActivityAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          {contact.activities.length === 0 ? (
            <div className="glass border border-relay-card-border rounded-2xl px-5 py-8 text-center text-[12.5px] text-relay-text-3">
              Nothing logged for {contact.firstName} yet.
            </div>
          ) : (
            <ul className="glass border border-relay-card-border divide-y divide-relay-hairline-soft rounded-2xl">
              {contact.activities.map((activity) => (
                <li key={activity.id} className="flex items-start gap-3 px-4 py-3.5">
                  <Avatar className="mt-0.5 size-7 shrink-0">
                    <AvatarFallback className="text-[10px]">
                      {initials(activity.author?.name ?? "—")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[13px] text-relay-text-1">
                      {activity.subject ?? activity.type.toLowerCase()}
                    </span>
                    {activity.body ? (
                      <span className="line-clamp-2 text-[12.5px] text-relay-text-2">{activity.body}</span>
                    ) : null}
                    <span className="text-[11.5px] text-relay-text-3">
                      {activity.author?.name ?? "System"} · {timeAgo(activity.occurredAt)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="emails" className="mt-4">
          {contact.emails.length === 0 ? (
            <div className="glass border border-relay-card-border rounded-2xl px-5 py-8 text-center text-[12.5px] text-relay-text-3">
              No email synced with {contact.firstName} yet.
            </div>
          ) : (
            <ul className="glass border border-relay-card-border divide-y divide-relay-hairline-soft rounded-2xl">
              {contact.emails.map((email) => (
                <li key={email.id} className="flex flex-col gap-1 px-4 py-3.5">
                  <span className="flex items-center justify-between gap-3">
                    <span className="truncate text-[13px] font-medium text-relay-text-1">{email.subject}</span>
                    <span className="shrink-0 text-[11.5px] text-relay-text-3">{timeAgo(email.sentAt)}</span>
                  </span>
                  <span className="line-clamp-2 text-[12.5px] text-relay-text-2">{email.snippet}</span>
                  <span className="text-[11.5px] text-relay-text-3">
                    {email.direction === "INBOUND" ? "Received from" : "Sent to"}{" "}
                    {email.direction === "INBOUND" ? email.fromAddress : email.toAddress}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
