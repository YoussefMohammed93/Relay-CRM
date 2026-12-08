import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";

import { requireUser } from "@/lib/auth/session";
import { companyFilterOptions, listCompanies, type CompanyFilters } from "@/lib/queries/company";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { CompaniesToolbar } from "@/components/companies/companies-toolbar";
import { CompanyDialog } from "@/components/companies/company-dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { formatMoney, initials, timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  owner?: string;
  industry?: string;
  sort?: string;
}>;

export default async function CompaniesPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const filters: CompanyFilters = {
    q: params.q,
    ownerId: params.owner,
    industry: params.industry,
    sort: (params.sort as CompanyFilters["sort"]) ?? "name",
  };

  const [{ owners, industries }, companies] = await Promise.all([
    companyFilterOptions(),
    listCompanies(filters),
  ]);

  const filtered = Boolean(params.q || params.owner || params.industry);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Companies"
        subtitle="Accounts, their contacts and their pipeline."
        action={
          <CompanyDialog
            owners={owners}
            defaultOwnerId={user.id}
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
                defaultOwnerId={user.id}
                trigger={<Button className="h-9 px-4">New company</Button>}
              />
            }
          />
        )
      ) : (
        <div className="surface glass-edge overflow-hidden">
          <p className="flex items-center gap-1.5 px-3 py-2 text-[11.5px] text-relay-text-3 sm:hidden">
            Swipe the table sideways for the rest of the columns
            <span aria-hidden>→</span>
          </p>
          <div className="relative overflow-x-auto overscroll-x-contain [-webkit-overflow-scrolling:touch]">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-relay-hairline text-left text-[11px] uppercase tracking-[0.12em] text-relay-text-3">
                <th className="sticky left-0 z-20 bg-[color-mix(in_oklab,var(--relay-surface)_92%,black)] px-4 py-3 font-medium shadow-[10px_0_14px_-8px_rgba(0,0,0,0.95)] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-16 after:translate-x-full after:bg-gradient-to-r after:from-black/95 after:to-transparent after:content-[''] sm:after:hidden">Company</th>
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
                  className="relative border-b border-relay-hairline-soft transition-colors last:border-0 hover:bg-relay-raised-hover"
                >
                  <td className="sticky left-0 z-10 whitespace-nowrap bg-[color-mix(in_oklab,var(--relay-surface)_92%,black)] px-3 py-3 shadow-[10px_0_14px_-8px_rgba(0,0,0,0.95)] after:pointer-events-none after:absolute after:inset-y-0 after:right-0 after:w-16 after:translate-x-full after:bg-gradient-to-r after:from-black/95 after:to-transparent after:content-[''] sm:bg-transparent sm:px-4 sm:after:hidden">
                    <Link href={`/companies/${company.id}`} className="group flex flex-col">
                      <span className="font-medium text-relay-text-1 group-hover:text-white">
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
                    {formatMoney(company.openPipeline)}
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
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-relay-base via-relay-base/60 to-transparent sm:hidden"
          />
          </div>
        </div>
      )}
    </div>
  );
}
