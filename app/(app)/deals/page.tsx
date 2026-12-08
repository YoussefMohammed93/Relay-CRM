import Link from "next/link";

import { requireUser } from "@/lib/auth/session";
import { deniedReason } from "@/lib/auth/can";
import {
  dealFilterOptions,
  listDeals,
  pipelineStages,
  type DealFilters,
} from "@/lib/queries/deal";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { DealsToolbar } from "@/components/deals/deals-toolbar";
import { DealBoard } from "@/components/deals/deal-board";
import { DealDialog } from "@/components/deals/deal-dialog";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  owner?: string;
  company?: string;
  stage?: string;
  status?: string;
  sort?: string;
}>;

export default async function DealsPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const filters: DealFilters = {
    q: params.q,
    ownerId: params.owner,
    companyId: params.company,
    stageId: params.stage,
    status: params.status as DealFilters["status"],
    sort: (params.sort as DealFilters["sort"]) ?? "activity",
  };

  const [{ owners, companies, contacts }, stages, deals] = await Promise.all([
    dealFilterOptions(),
    pipelineStages(),
    listDeals(filters),
  ]);

  const actor = { id: user.id, role: user.role };
  const moveDenied = deniedReason(actor, "deal:update");
  const createDenied = deniedReason(actor, "deal:create");
  const filtered = Boolean(params.q || params.owner || params.company || params.stage || params.status);

  const open = deals.filter((deal) => deal.status === "OPEN");
  const openValue = open.reduce((sum, deal) => sum + deal.amount, 0);
  const won = deals.filter((deal) => deal.status === "WON");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Deals"
        subtitle="Every open deal by stage, with the table and the drawer behind the same filters."
        action={
          <DealDialog
            companies={companies}
            contacts={contacts}
            stages={stages}
            owners={owners}
            trigger={
              <Button size="sm" disabled={Boolean(createDenied)} title={createDenied ?? undefined}>
                New deal
              </Button>
            }
          />
        }
      />

      <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12.5px] text-relay-text-3">
        <span>
          <span className="font-semibold tabular-nums text-relay-text-1">{open.length}</span> open
        </span>
        <span>
          <span className="font-semibold tabular-nums text-relay-text-1">{formatMoney(openValue)}</span> in
          pipeline
        </span>
        <span>
          <span className="font-semibold tabular-nums text-relay-text-1">{won.length}</span> won
        </span>
      </dl>

      <DealsToolbar owners={owners} companies={companies} stages={stages} />

      {deals.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No deals match those filters"
            body="Clear the search or pick a different stage. Filters live in the URL, so this view is shareable as it stands."
            action={
              <Button variant="outline" size="sm" render={<Link href="/deals" />}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No deals yet"
            body="A deal carries the amount, the stage and the close date for a relationship."
            action={
              <DealDialog
                companies={companies}
                contacts={contacts}
                stages={stages}
                owners={owners}
                trigger={
                  <Button size="sm" disabled={Boolean(createDenied)} title={createDenied ?? undefined}>
                    New deal
                  </Button>
                }
              />
            }
          />
        )
      ) : (
        <DealBoard stages={stages} deals={deals} readOnlyReason={moveDenied} />
      )}
    </div>
  );
}
