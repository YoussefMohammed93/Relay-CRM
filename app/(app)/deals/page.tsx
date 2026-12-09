import type { Metadata } from "next";
import Link from "next/link";

import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/can";
import {
  dealFilterOptions,
  listDeals,
  pipelineStages,
  type DealFilters,
  type DealSort,
} from "@/lib/queries/deal";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { DealsToolbar } from "@/components/deals/deals-toolbar";
import { DealBoard } from "@/components/deals/deal-board";
import { DealDialog } from "@/components/deals/deal-dialog";
import { Button } from "@/components/ui/button";
import { getCurrency } from "@/lib/workspace";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Deals",
  description: "Every deal by stage, with its value, owner and close date, in a board you can drag between stages.",
  path: "/deals",
});

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  owner?: string;
  stage?: string;
  status?: string;
  sort?: string;
}>;

const SORTS: DealSort[] = ["activity", "amount", "close", "name"];

export default async function DealsPage({ searchParams }: { searchParams: SearchParams }) {
  const currency = await getCurrency();
  const user = await requireUser();
  const params = await searchParams;

  const sort = SORTS.includes(params.sort as DealSort) ? (params.sort as DealSort) : "activity";
  const filters: DealFilters = {
    q: params.q,
    ownerId: params.owner,
    stageId: params.stage,
    status: params.status === "OPEN" || params.status === "WON" || params.status === "LOST" ? params.status : undefined,
    sort,
  };

  const [{ owners, companies, contacts }, stages, deals] = await Promise.all([
    dealFilterOptions(),
    pipelineStages(),
    listDeals(filters),
  ]);

  const actor = { id: user.id, role: user.role };
  const canCreate = can(actor, "deal:create");
  const canMove = can(actor, "deal:update");

  const open = deals.filter((deal) => deal.status === "OPEN");
  const won = deals.filter((deal) => deal.status === "WON");
  const lost = deals.filter((deal) => deal.status === "LOST");
  const openValue = open.reduce((sum, deal) => sum + deal.amount, 0);
  const weighted = open.reduce((sum, deal) => sum + (deal.amount * deal.probability) / 100, 0);
  const wonValue = won.reduce((sum, deal) => sum + deal.amount, 0);
  const average = deals.length ? deals.reduce((sum, deal) => sum + deal.amount, 0) / deals.length : 0;

  const filtered = Boolean(params.q || params.owner || params.stage || params.status);

  const newDeal = (
    <DealDialog
      currency={currency}
      companies={companies}
      contacts={contacts}
      stages={stages}
      owners={owners}
      defaultOwnerId={user.id}
      trigger={
        <Button className="h-9 px-4" disabled={!canCreate} title={canCreate ? undefined : "You cannot create deals"}>
          New deal
        </Button>
      }
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Deals"
        subtitle="Every deal by stage. Drag a card to move it, or open it to edit the record."
        action={newDeal}
      />

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        <Stat label="Open pipeline" value={formatMoney(openValue, currency)} caption={`${open.length} open ${open.length === 1 ? "deal" : "deals"}`} />
        <Stat
          label="Weighted"
          value={formatMoney(weighted, currency)}
          caption="Amount × stage probability"
        />
        <Stat label="Won" value={formatMoney(wonValue, currency)} caption={`${won.length} won · ${lost.length} lost`} />
        <Stat
          label="Average deal"
          value={formatMoney(average, currency)}
          caption={`Across ${deals.length} deals`}
        />
      </div>

      <DealsToolbar owners={owners} stages={stages} />

      {deals.length === 0 ? (
        filtered ? (
          <EmptyState
            title="No deals match those filters"
            body="Clear the search or pick a different owner or stage. Filters live in the URL, so this view is shareable as it stands."
            action={
              <Button variant="outline" className="h-9 px-4" render={<Link href="/deals" />}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No deals yet"
            body="A deal carries the amount, the stage and the close date for a relationship. Create the first one and it lands on the board."
            action={newDeal}
          />
        )
      ) : (
        <DealBoard stages={stages} deals={deals} canMove={canMove} currency={currency} />
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  caption,
  className,
}: {
  label: string;
  value: string;
  caption: string;
  className?: string;
}) {
  return (
    <div className={cn("surface rounded-3xl p-3.5 sm:p-5", className)}>
      <p className="text-[10.5px] uppercase tracking-[0.14em] text-relay-text-3">{label}</p>
      <p className="mt-1.5 text-lg font-semibold tabular-nums text-relay-text-1 sm:text-2xl">{value}</p>
      <p className="mt-1 text-[11.5px] text-relay-text-3">{caption}</p>
    </div>
  );
}
