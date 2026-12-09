import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

import { requireUser } from "@/lib/auth/session";
import { companyFilterOptions, listCompanies, type CompanyFilters } from "@/lib/queries/company";
import { readPageRequest } from "@/lib/pagination";
import { PagedList } from "@/components/ui/pager";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { CompaniesToolbar } from "@/components/companies/companies-toolbar";
import { CompanyDialog } from "@/components/companies/company-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getCurrency } from "@/lib/workspace";
import { formatMoney, initials, timeAgo } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Companies",
  description: "The accounts in the workspace, with their owner, size and open pipeline.",
  path: "/companies",
});

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  owner?: string;
  industry?: string;
  sort?: string;
  page?: string;
  perPage?: string;
}>;

export default async function CompaniesPage({ searchParams }: { searchParams: SearchParams }) {
  const currency = await getCurrency();
  const user = await requireUser();
  const params = await searchParams;
  const request = readPageRequest(params);

  const filters: CompanyFilters = {
    q: params.q,
    ownerId: params.owner,
    industry: params.industry,
    sort: (params.sort as CompanyFilters["sort"]) ?? "name",
  };

  const [{ owners, industries }, result] = await Promise.all([
    companyFilterOptions(),
    listCompanies(filters, request),
  ]);
  const companies = result.items;

  const filtered = Boolean(params.q || params.owner || params.industry);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Companies"
        subtitle="Accounts, their contacts and their pipeline."
        action={
          <CompanyDialog
            owners={owners}
            defaultOwnerId={owners.some((o) => o.id === user.id) ? user.id : owners[0]?.id}
            trigger={<Button className="h-9 px-4">New company</Button>}
          />
        }
      />

      <CompaniesToolbar owners={owners} industries={industries} />

      {companies.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No companies match those filters"
            body="Clear the search or pick a different owner. Filters live in the URL, so this view is shareable as it stands."
            action={
              <Button variant="outline" size="sm" render={<Link href="/companies" />}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No companies yet"
            body="Add the first account and its contacts, deals and activity will collect here."
            action={
              <CompanyDialog
                owners={owners}
                defaultOwnerId={owners.some((o) => o.id === user.id) ? user.id : owners[0]?.id}
                trigger={<Button className="h-9 px-4">New company</Button>}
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
          noun="companies"
        >
        <div className="flex flex-col gap-2 sm:hidden">
          {companies.map((company) => (
            <Link
              key={company.id}
              href={`/companies/${company.id}`}
              className="surface block rounded-2xl border border-relay-card-border px-4 py-3 transition-colors active:bg-relay-raised-hover"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-relay-text-1">{company.name}</p>
                  <p className="truncate text-[12px] text-relay-text-3">{company.domain ?? "No domain"}</p>
                </div>
                <span className="shrink-0 text-[13px] tabular-nums text-relay-text-1">
                  {formatMoney(company.openPipeline, currency)}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-[11.5px] text-relay-text-3">
                <Avatar className="size-5 shrink-0">
                  <AvatarFallback className="text-[9px]">{initials(company.ownerName ?? "—")}</AvatarFallback>
                </Avatar>
                <span className="truncate">{company.ownerName ?? "Unassigned"}</span>
                <span aria-hidden className="text-relay-text-3/60">·</span>
                <span className="shrink-0">{timeAgo(company.lastActivity)}</span>
                <span aria-hidden className="text-relay-text-3/60">·</span>
                <span className="shrink-0">{company.contacts} contacts</span>
              </div>
            </Link>
          ))}
        </div>
        <div className="surface hidden overflow-hidden rounded-2xl border border-relay-card-border sm:block">
          <p className="flex items-center justify-between gap-2 border-b border-relay-hairline-soft px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.12em] text-relay-text-3 sm:hidden">
            Swipe for more
            <span aria-hidden className="text-relay-text-2">→</span>
          </p>
          <div className="relative">
          <div className="overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
          <table className="w-full min-w-[720px] border-collapse text-sm [&_td]:whitespace-nowrap [&_th]:whitespace-nowrap">
            <thead>
              <tr className="border-b border-relay-hairline text-left text-[11px] uppercase tracking-[0.12em] text-relay-text-3">
                <th className="sticky left-0 z-20 bg-relay-sticky px-4 py-3 font-medium shadow-[1px_0_0_0_rgba(255,255,255,0.07)] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-6 after:translate-x-full after:bg-gradient-to-r after:from-relay-sticky after:to-transparent after:content-[''] sm:bg-transparent sm:shadow-none sm:after:hidden">Company</th>
                <th className="px-4 py-3 font-medium">Industry</th>
                <th className="px-4 py-3 font-medium text-right">Contacts</th>
                <th className="px-4 py-3 font-medium text-right">Open pipeline</th>
                <th className="px-4 py-3 font-medium">Owner</th>
                <th className="px-4 py-3 font-medium">Last activity</th>
                <th className="w-10 px-2 py-3" />
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => (
                <tr
                  key={company.id}
                  data-clickable="true"
                  className="group/row relative cursor-pointer border-b border-relay-hairline-soft transition-colors last:border-0 hover:bg-relay-raised-hover"
                >
                  <td className="sticky left-0 z-10 whitespace-nowrap bg-relay-sticky px-4 py-3 shadow-[1px_0_0_0_rgba(255,255,255,0.07)] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-6 after:translate-x-full after:bg-gradient-to-r after:from-relay-sticky after:to-transparent after:content-[''] transition-colors group-hover/row:bg-relay-sticky-hover sm:bg-transparent sm:shadow-none sm:after:hidden sm:group-hover/row:bg-transparent">
                    <Link href={`/companies/${company.id}`} className="group flex flex-col after:absolute after:inset-0 after:content-['']">
                      <span className="font-medium text-relay-text-1 group-hover:text-relay-text-1">
                        {company.name}
                      </span>
                      <span className="text-[12px] text-relay-text-3">{company.domain ?? "No domain"}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-relay-text-2">
                    <Link
                      href={`/companies/${company.id}`}
                      className="absolute inset-0 z-10"
                      aria-label={`Open ${company.name}`}
                    />
                    {company.industry ?? "—"}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-relay-text-2 sm:px-4">
                    {company.contacts}
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums sm:px-4 text-relay-text-1">
                    {formatMoney(company.openPipeline, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="flex items-center gap-2 text-relay-text-2">
                      <Avatar className="size-6">
                        <AvatarFallback className="text-[10px]">{initials(company.ownerName ?? "—")}</AvatarFallback>
                      </Avatar>
                      {company.ownerName ?? "Unassigned"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-relay-text-3">
                    {timeAgo(company.lastActivity)}
                  </td>
                  <td className="px-2 py-3 text-right">
                    <Link href={`/companies/${company.id}`} aria-label={`Open ${company.name}`}>
                      <ArrowRight size={14} className="text-relay-text-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
            </div>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-relay-base via-relay-base/55 to-transparent sm:hidden"
            />
          </div>
        </div>
        </PagedList>
      )}
    </div>
  );
}
