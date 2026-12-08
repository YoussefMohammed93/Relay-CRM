import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

async function loadNumbers() {
  try {
    const [open, won, all] = await Promise.all([
      prisma.deal.aggregate({ where: { status: "OPEN" }, _sum: { amount: true }, _count: true }),
      prisma.deal.aggregate({ where: { status: "WON" }, _sum: { amount: true }, _count: true }),
      prisma.deal.count(),
    ]);
    return {
      openPipeline: Number(open._sum.amount ?? 0),
      openCount: open._count,
      wonValue: Number(won._sum.amount ?? 0),
      wonCount: won._count,
      total: all,
    };
  } catch {
    return null;
  }
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default async function DashboardPage() {
  const numbers = await loadNumbers();

  return (
    <div className="relative isolate flex min-h-[calc(100dvh-12.5rem)] lg:min-h-[calc(100dvh-7rem)] flex-col gap-6">
      {/* The backdrop sits behind everything on this page and in front of the
          page background. It is `none` until the art token is set. */}
      <div aria-hidden className="dashboard-backdrop -z-10" />

      <div className="relative flex flex-col gap-6">
        <PageHeader title="Dashboard" subtitle="Pipeline, wins and what needs attention." />

        {!numbers || numbers.total === 0 ? (
          <EmptyState
            title="No deals yet"
            body="Once the seed runs, this page shows open pipeline, deals won this month, average deal size and win rate, with a 30-day sparkline on each."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Kpi label="Open pipeline" value={money.format(numbers.openPipeline)} caption={`${numbers.openCount} open deals`} />
            <Kpi label="Won" value={money.format(numbers.wonValue)} caption={`${numbers.wonCount} closed won`} />
            <Kpi label="Total deals" value={String(numbers.total)} caption="All time" />
            <Kpi label="Win rate" value={`${Math.round((numbers.wonCount / Math.max(numbers.total, 1)) * 100)}%`} caption="Won of all deals" />
          </div>
        )}
      </div>
    </div>
  );
}

function Kpi({ label, value, caption }: { label: string; value: string; caption: string }) {
  return (
    <div className="dashboard-card rounded-3xl p-5">
      <p className="text-[11px] uppercase tracking-[0.14em] text-relay-text-3">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-relay-text-1">{value}</p>
      <p className="mt-1 text-xs text-relay-text-3">{caption}</p>
    </div>
  );
}
