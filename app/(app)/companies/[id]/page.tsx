import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, EnvelopeSimple, Phone } from "@phosphor-icons/react/dist/ssr";

import { requireUser } from "@/lib/auth/session";
import { deniedReason } from "@/lib/auth/can";
import { secondaryButtonClass, tabBadgeClass } from "@/components/ui/field";
import { getCompanyDetail, companyFilterOptions } from "@/lib/queries/company";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CompanyDialog } from "@/components/companies/company-dialog";
import { CompanyArchiveButton } from "@/components/companies/company-archive";
import { getCurrency } from "@/lib/workspace";
import { formatMoney, formatDate, initials, timeAgo } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Company",
  description: "One company: its contacts, deals and activity.",
});

export const dynamic = "force-dynamic";

const SIZE_LABEL: Record<string, string> = {
  SOLO: "Solo",
  SMALL: "Small",
  MID: "Mid",
  LARGE: "Large",
};

export default async function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currency = await getCurrency();
  const { id } = await params;
  const user = await requireUser();
  const company = await getCompanyDetail(id);
  if (!company) notFound();

  const { owners } = await companyFilterOptions();
  const actor = { id: user.id, role: user.role, isDemo: user.isDemo };
  const archiveDenied = deniedReason(actor, "company:archive");
  const editDenied = deniedReason(actor, "company:update");

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/companies"
        className="flex w-fit items-center gap-1.5 text-[12.5px] text-relay-text-3 transition-colors hover:text-relay-text-1"
      >
        <ArrowLeft size={13} /> Companies
      </Link>

      <header className="surface border border-relay-card-border px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight text-relay-text-1">{company.name}</h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-relay-text-3">
              {company.domain ? (
                <a
                  href={`https://${company.domain}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-relay-accent hover:underline"
                >
                  {company.domain}
                  <ArrowUpRight size={12} />
                </a>
              ) : (
                <span>No domain</span>
              )}
              {company.industry ? <span>· {company.industry}</span> : null}
              {company.size ? <span>· {SIZE_LABEL[company.size]}</span> : null}
              {company.location ? <span>· {company.location}</span> : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-2 rounded-xl border border-relay-hairline px-2.5 py-1.5 text-[12.5px] text-relay-text-2">
              <Avatar className="size-5">
                <AvatarFallback className="text-[9px]">
                  {initials(company.owner?.name ?? "Unassigned")}
                </AvatarFallback>
              </Avatar>
              {company.owner?.name ?? "Unassigned"}
            </span>
            <CompanyDialog
              owners={owners}
              company={{
                id: company.id,
                name: company.name,
                domain: company.domain ?? "",
                industry: company.industry ?? "",
                size: company.size ?? undefined,
                location: company.location ?? "",
                ownerId: company.ownerId ?? "",
              }}
              trigger={
                <Button
                  variant="outline"
                  className={`h-9 px-4 ${secondaryButtonClass}`}
                  disabled={Boolean(editDenied)}
                  title={editDenied ?? undefined}
                >
                  Edit
                </Button>
              }
            />
            <CompanyArchiveButton id={company.id} name={company.name} disabledReason={archiveDenied} />
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-relay-hairline pt-4 sm:grid-cols-4">
          {[
            { label: "Open pipeline", value: formatMoney(company.stats.openPipeline, currency), sub: `${company.stats.openCount} open` },
            { label: "Won to date", value: formatMoney(company.stats.won, currency), sub: `${company.stats.wonCount} closed` },
            { label: "Contacts", value: String(company.contacts.length), sub: "active" },
            { label: "Deals", value: String(company.deals.length), sub: "all time" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col gap-0.5">
              <dt className="text-[11px] uppercase tracking-[0.12em] text-relay-text-3">{stat.label}</dt>
              <dd className="text-lg font-semibold tabular-nums text-relay-text-1">{stat.value}</dd>
              <span className="text-[11.5px] text-relay-text-3">{stat.sub}</span>
            </div>
          ))}
        </dl>
      </header>

      <Tabs defaultValue="contacts">
        <TabsList>
          <TabsTrigger value="contacts">
            Contacts <span className={tabBadgeClass}>{company.contacts.length}</span>
          </TabsTrigger>
          <TabsTrigger value="deals">
            Deals <span className={tabBadgeClass}>{company.deals.length}</span>
          </TabsTrigger>
          <TabsTrigger value="activity">
            Activity
          </TabsTrigger>
          <TabsTrigger value="emails">
            Emails <span className={tabBadgeClass}>{company.emails.length}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contacts" className="mt-4">
          {company.contacts.length === 0 ? (
            <p className="surface border border-relay-card-border px-5 py-8 text-center text-sm text-relay-text-3">
              No contacts yet.
            </p>
          ) : (
            <ul className="surface border border-relay-card-border divide-y divide-relay-hairline-soft">
              {company.contacts.map((contact) => (
                <li key={contact.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar className="size-8">
                    <AvatarFallback className="text-[11px]">
                      {initials(`${contact.firstName} ${contact.lastName}`)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-relay-text-1">
                      {contact.firstName} {contact.lastName}
                    </p>
                    <p className="truncate text-[12px] text-relay-text-3">{contact.title ?? "—"}</p>
                    <a
                      href={`mailto:${contact.email}`}
                      className="mt-0.5 flex items-center gap-1.5 truncate text-[12px] text-relay-text-2 hover:text-relay-text-1 sm:hidden"
                    >
                      <EnvelopeSimple size={12} /> {contact.email}
                    </a>
                  </div>
                  <a
                    href={`mailto:${contact.email}`}
                    className="hidden items-center gap-1.5 text-[12.5px] text-relay-text-2 hover:text-relay-text-1 sm:flex"
                  >
                    <EnvelopeSimple size={13} /> {contact.email}
                  </a>
                  {contact.phone ? (
                    <span className="hidden items-center gap-1.5 text-[12.5px] text-relay-text-3 lg:flex">
                      <Phone size={13} /> {contact.phone}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>

        <TabsContent value="deals" className="mt-4">
          {company.deals.length === 0 ? (
            <p className="surface border border-relay-card-border px-5 py-8 text-center text-sm text-relay-text-3">
              No deals for this company yet.
            </p>
          ) : (
            <div className="surface border border-relay-card-border overflow-hidden">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-relay-hairline text-left text-[11px] uppercase tracking-[0.12em] text-relay-text-3">
                    <th className="px-4 py-2.5 font-medium">Deal</th>
                    <th className="px-4 py-2.5 font-medium">Stage</th>
                    <th className="px-4 py-2.5 text-right font-medium">Amount</th>
                    <th className="hidden px-4 py-2.5 font-medium md:table-cell">Close date</th>
                    <th className="hidden px-4 py-2.5 font-medium md:table-cell">Last activity</th>
                  </tr>
                </thead>
                <tbody>
                  {company.deals.map((deal) => (
                    <tr key={deal.id} className="border-b border-relay-hairline-soft last:border-0">
                      <td className="px-4 py-2.5 text-relay-text-1">{deal.title}</td>
                      <td className="px-4 py-2.5 text-relay-text-2">{deal.stage.name}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums text-relay-text-1">
                        {formatMoney(Number(deal.amount), currency)}
                      </td>
                      <td className="hidden px-4 py-2.5 text-relay-text-3 md:table-cell">
                        {formatDate(deal.closeDate)}
                      </td>
                      <td className="hidden px-4 py-2.5 text-relay-text-3 md:table-cell">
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
          {company.activities.length === 0 ? (
            <p className="surface border border-relay-card-border px-5 py-8 text-center text-sm text-relay-text-3">
              Nothing logged against this company yet.
            </p>
          ) : (
            <ol className="surface border border-relay-card-border px-5 py-4">
              {company.activities.map((activity, index) => (
                <li key={activity.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {index < company.activities.length - 1 ? (
                    <span aria-hidden className="absolute left-[5px] top-3 h-full w-px bg-relay-raised-hover" />
                  ) : null}
                  <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-relay-accent-soft ring-1 ring-relay-accent/60" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-relay-text-1">
                      <span className="text-[11px] uppercase tracking-[0.1em] text-relay-text-3">
                        {activity.type.toLowerCase()}
                      </span>{" "}
                      {activity.subject ?? "—"}
                    </p>
                    {activity.body ? (
                      <p className="mt-0.5 text-[12.5px] leading-relaxed text-relay-text-2">{activity.body}</p>
                    ) : null}
                    <p className="mt-1 text-[11.5px] text-relay-text-3">
                      {activity.author?.name ?? "System"} · {timeAgo(activity.occurredAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </TabsContent>

        <TabsContent value="emails" className="mt-4">
          {company.emails.length === 0 ? (
            <p className="surface border border-relay-card-border px-5 py-8 text-center text-sm text-relay-text-3">
              No email matched this domain yet.
            </p>
          ) : (
            <ul className="surface border border-relay-card-border divide-y divide-relay-hairline-soft">
              {company.emails.map((email) => (
                <li key={email.id} className="px-4 py-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-sm font-medium text-relay-text-1">{email.subject}</p>
                    <span className="shrink-0 text-[11.5px] text-relay-text-3">{timeAgo(email.sentAt)}</span>
                  </div>
                  <p className="truncate text-[12.5px] text-relay-text-3">{email.snippet}</p>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
