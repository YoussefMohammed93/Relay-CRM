import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, EnvelopeSimple, Fire, Trophy } from "@phosphor-icons/react/dist/ssr";

import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { ClosedTrend, StageBars, WinRateRing } from "@/components/dashboard/charts";
import { loadDashboard } from "@/lib/queries/dashboard";
import { getCurrency } from "@/lib/workspace";
import { formatDay, formatMoney, timeAgo } from "@/lib/format";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Dashboard",
  description: "The pipeline at a glance: open deals, the month's wins, tasks that are due and the deals that need a next step.",
  path: "/dashboard",
});

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const currency = await getCurrency();
  let data: Awaited<ReturnType<typeof loadDashboard>> | null = null;
  try {
    data = await loadDashboard();
  } catch {
    data = null;
  }

  if (!data || data.total === 0) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Dashboard" subtitle="Pipeline, wins and what needs attention." />
        <EmptyState
          title="No deals yet"
          body="Once the seed runs, this page shows open pipeline, deals won this month, average deal size and win rate, with the pipeline by stage, the closed trend and what needs attention."
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title="Dashboard" subtitle="Pipeline, wins and what needs attention." />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Open pipeline" value={formatMoney(data.openValue, currency)} caption={`${data.openCount} open deals`} />
        <Kpi label="Weighted" value={formatMoney(data.weighted, currency)} caption="Amount × stage probability" />
        <Kpi label="Won" value={formatMoney(data.wonValue, currency)} caption={`${data.wonCount} closed won`} />
        <Kpi label="Win rate" value={`${data.winRate}%`} caption={`${data.wonCount} won · ${data.lostCount} lost`} />
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <Panel title="Pipeline by stage" caption="Open value sitting in each stage">
          <StageBars data={data.stageSlices} currency={currency} />
        </Panel>
        <Panel title="Closed over six months" caption="Won against lost, by the month it closed">
          <ClosedTrend data={data.trend} currency={currency} />
        </Panel>
      </div>

      <div className="grid gap-3 xl:grid-cols-3">
        <Panel title="Win rate" caption={`${data.wonCount} won of ${data.wonCount + data.lostCount} decided`}>
          <WinRateRing value={data.winRate} />
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-relay-hairline-soft pt-3 text-center">
            <Figure label="Average deal" value={formatMoney(data.averageDeal, currency)} />
            <Figure label="Total deals" value={String(data.total)} />
          </div>
        </Panel>

        <Panel title="Biggest open deals" caption="By value, still in play" action={{ href: "/deals", label: "Board" }}>
          <ul className="flex flex-col divide-y divide-relay-hairline-soft">
            {data.topOpen.map((deal) => (
              <li key={deal.id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <Link href={`/deals/${deal.id}`} className="block truncate text-[13px] font-medium text-relay-text-1 hover:underline">
                    {deal.title}
                  </Link>
                  <p className="truncate text-[11.5px] text-relay-text-3">
                    {deal.company} · {deal.stage}
                    {deal.closeDate ? ` · ${formatDay(deal.closeDate)}` : ""}
                  </p>
                </div>
                <p className="shrink-0 text-[13px] font-medium tabular-nums text-relay-text-1">{formatMoney(deal.amount, currency)}</p>
              </li>
            ))}
            {data.topOpen.length === 0 ? <li className="py-2 text-[12.5px] text-relay-text-3">Nothing open right now.</li> : null}
          </ul>
        </Panel>

        <Panel title="Needs attention" caption="Overdue work and mail nobody has answered" action={{ href: "/tasks", label: "Tasks" }}>
          <ul className="flex flex-col gap-2">
            {data.overdue.map((task) => (
              <li key={task.id} className="flex items-start gap-2.5 rounded-xl border border-relay-danger/25 bg-relay-danger/10 px-2.5 py-2">
                <Fire size={15} className="mt-0.5 shrink-0 text-relay-danger" />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium text-relay-text-1">{task.title}</p>
                  <p className="truncate text-[11px] text-relay-text-3">
                    {task.company ? `${task.company} · ` : ""}due {formatDay(task.dueAt)}
                  </p>
                </div>
              </li>
            ))}
            {data.unhandled.slice(0, 2).map((email) => (
              <li key={email.id} className="flex items-start gap-2.5 rounded-xl border border-relay-hairline-soft bg-relay-raised px-2.5 py-2">
                <EnvelopeSimple size={15} className="mt-0.5 shrink-0 text-relay-text-3" />
                <div className="min-w-0">
                  <p className="truncate text-[12.5px] font-medium text-relay-text-1">{email.subject}</p>
                  <p className="truncate text-[11px] text-relay-text-3">
                    {email.fromName} · {timeAgo(email.sentAt)}
                  </p>
                </div>
              </li>
            ))}
            {data.overdue.length === 0 && data.unhandled.length === 0 ? (
              <li className="flex items-center gap-2 rounded-xl border border-relay-hairline-soft bg-relay-raised px-2.5 py-2 text-[12.5px] text-relay-text-2">
                <Trophy size={15} className="text-relay-success" /> Nothing overdue and nothing unread.
              </li>
            ) : null}
          </ul>
          <p className="mt-3 border-t border-relay-hairline-soft pt-2.5 text-[11.5px] text-relay-text-3">
            {data.overdueCount} overdue {data.overdueCount === 1 ? "task" : "tasks"} · {data.unhandledCount} unanswered{" "}
            {data.unhandledCount === 1 ? "message" : "messages"}
          </p>
        </Panel>
      </div>

      <Panel title="Recent activity" caption="The last six things that happened" action={{ href: "/inbox", label: "Inbox" }}>
        <ul className="flex flex-col divide-y divide-relay-hairline-soft">
          {data.activity.map((row) => (
            <li key={row.id} className="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
              <span className="w-[64px] shrink-0 text-[11px] uppercase tracking-[0.08em] text-relay-text-3">
                {row.type.replace("_", " ").toLowerCase()}
              </span>
              <p className="min-w-0 flex-1 truncate text-[12.5px] text-relay-text-1">{row.subject ?? row.deal ?? "Activity"}</p>
              <p className="shrink-0 text-[11.5px] text-relay-text-3">
                {row.author ? `${row.author} · ` : ""}
                {timeAgo(row.occurredAt)}
              </p>
            </li>
          ))}
          {data.activity.length === 0 ? <li className="py-2 text-[12.5px] text-relay-text-3">No activity yet.</li> : null}
        </ul>
      </Panel>
    </div>
  );
}

function Kpi({ label, value, caption }: { label: string; value: string; caption: string }) {
  return (
    <div className="surface rounded-3xl p-4">
      <p className="text-[11px] uppercase tracking-[0.14em] text-relay-text-3">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-relay-text-1">{value}</p>
      <p className="mt-1 text-xs text-relay-text-3">{caption}</p>
    </div>
  );
}

function Panel({
  title,
  caption,
  action,
  children,
}: {
  title: string;
  caption?: string;
  action?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <section className="surface flex flex-col rounded-3xl p-4">
      <header className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13.5px] font-semibold text-relay-text-1">{title}</h2>
          {caption ? <p className="mt-0.5 text-[11.5px] text-relay-text-3">{caption}</p> : null}
        </div>
        {action ? (
          <Link
            href={action.href}
            className="flex shrink-0 items-center gap-1 rounded-lg px-1.5 py-1 text-[11.5px] font-medium text-relay-text-2 transition-colors hover:bg-relay-raised hover:text-relay-text-1"
          >
            {action.label}
            <ArrowRight size={12} />
          </Link>
        ) : null}
      </header>
      {children}
    </section>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.1em] text-relay-text-3">{label}</p>
      <p className="mt-0.5 text-[13.5px] font-semibold tabular-nums text-relay-text-1">{value}</p>
    </div>
  );
}
