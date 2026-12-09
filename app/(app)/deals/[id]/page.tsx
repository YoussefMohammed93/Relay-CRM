import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowsLeftRight,
  CalendarBlank,
  CheckSquare,
  EnvelopeSimple,
  GearSix,
  NotePencil,
  Phone,
  Sparkle,
} from "@phosphor-icons/react/dist/ssr";

import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/can";
import {
  dealFilterOptions,
  getDealDetail,
  pipelineStages,
  type DealDetail,
} from "@/lib/queries/deal";
import { PageHeader } from "@/components/shell/page-header";
import { DealDialog } from "@/components/deals/deal-dialog";
import { DealStageMover } from "@/components/deals/deal-stage-mover";
import { DealDelete } from "@/components/deals/deal-delete";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { secondaryButtonClass } from "@/components/ui/field";
import { getCurrency } from "@/lib/workspace";
import { formatDate, formatMoney, initials, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Deal",
  description: "One deal: its stage, value, contacts, activity and the tasks that move it forward.",
});

export const dynamic = "force-dynamic";

const ACTIVITY_ICON: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  NOTE: NotePencil,
  CALL: Phone,
  MEETING: CalendarBlank,
  EMAIL: EnvelopeSimple,
  STAGE_CHANGE: ArrowsLeftRight,
  TASK: CheckSquare,
  SYSTEM: GearSix,
};

const ACTIVITY_LABEL: Record<string, string> = {
  NOTE: "Note",
  CALL: "Call",
  MEETING: "Meeting",
  EMAIL: "Email",
  STAGE_CHANGE: "Stage change",
  TASK: "Task",
  SYSTEM: "System",
};

const PRIORITY_TONE: Record<string, string> = {
  HIGH: "border-relay-danger/35 bg-relay-danger/10 text-relay-danger",
  MEDIUM: "border-relay-warning/35 bg-relay-warning/10 text-relay-warning",
  LOW: "border-relay-hairline bg-relay-raised text-relay-text-2",
};

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currency = await getCurrency();
  const user = await requireUser();
  const { id } = await params;

  const [deal, stages, { owners, companies, contacts }] = await Promise.all([
    getDealDetail(id),
    pipelineStages(),
    dealFilterOptions(),
  ]);

  if (!deal) notFound();

  const actor = { id: user.id, role: user.role };
  const canEdit = can(actor, "deal:update", { ownerId: deal.ownerId });
  const canDelete = can(actor, "deal:delete");
  const stage = stages.find((entry) => entry.id === deal.stageId);

  return (
    <div className="flex flex-col gap-5">
      <Link
        href="/deals"
        className="inline-flex w-fit items-center gap-1.5 text-[12.5px] text-relay-text-3 transition-colors hover:text-relay-text-1"
      >
        <ArrowLeft size={14} /> All deals
      </Link>

      <PageHeader
        title={deal.title}
        subtitle={`${deal.companyName}${deal.contactName ? ` · ${deal.contactName}` : ""} · ${formatMoney(deal.amount, currency)}`}
        action={
          <div className="flex items-center gap-2">
            <DealDialog
              currency={currency}
              companies={companies}
              contacts={contacts}
              stages={stages}
              owners={owners}
              defaults={{
                id: deal.id,
                title: deal.title,
                companyId: deal.companyId,
                contactId: deal.contactId ?? undefined,
                stageId: deal.stageId,
                ownerId: deal.ownerId,
                amount: String(deal.amount),
                closeDate: deal.closeDate ? deal.closeDate.toISOString().slice(0, 10) : undefined,
              }}
              trigger={
                <Button
                  className="h-9 px-4"
                  disabled={!canEdit}
                  title={canEdit ? undefined : "You can only edit deals you own"}
                >
                  Edit deal
                </Button>
              }
            />
            {canDelete ? <DealDelete dealId={deal.id} title={deal.title} /> : null}
          </div>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <section className="surface rounded-3xl p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-relay-text-3">Stage</p>
                <p className="mt-1.5 flex items-center gap-2 text-lg font-semibold text-relay-text-1">
                  {deal.stageName}
                  <StatusPill status={deal.status} />
                </p>
                <p className="mt-1 text-[12px] text-relay-text-3">
                  {stage ? `${stage.probability}% probability` : `${deal.probability}% probability`}
                  {deal.closeDate ? ` · closes ${formatDate(deal.closeDate)}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10.5px] uppercase tracking-[0.14em] text-relay-text-3">Amount</p>
                <p className="mt-1.5 text-xl font-semibold tabular-nums text-relay-text-1">
                  {formatMoney(deal.amount, currency)}
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-relay-hairline-soft pt-4">
              <p className="mb-2 text-[11.5px] text-relay-text-3">Move to another stage</p>
              <DealStageMover
                dealId={deal.id}
                stageId={deal.stageId}
                stages={stages.map(({ id: stageId, name, probability }) => ({ id: stageId, name, probability }))}
                canMove={canEdit}
              />
            </div>
          </section>

          <Panel title="Activity">
            {deal.activities.length === 0 ? (
              <Empty>No activity on this deal yet.</Empty>
            ) : (
              <ol className="flex flex-col">
                {deal.activities.map((activity, index) => {
                  const Icon = ACTIVITY_ICON[activity.type] ?? Sparkle;
                  return (
                    <li key={activity.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full border border-relay-hairline bg-relay-raised text-relay-text-2">
                          <Icon size={13} />
                        </span>
                        {index < deal.activities.length - 1 ? (
                          <span aria-hidden className="w-px flex-1 bg-relay-hairline-soft" />
                        ) : null}
                      </div>
                      <div className={cn("min-w-0 flex-1", index < deal.activities.length - 1 && "pb-4")}>
                        <p className="text-[13px] text-relay-text-1">
                          {activity.subject ?? ACTIVITY_LABEL[activity.type] ?? activity.type}
                        </p>
                        {activity.body ? (
                          <p className="mt-0.5 line-clamp-2 text-[12px] text-relay-text-3">{activity.body}</p>
                        ) : null}
                        <p className="mt-0.5 text-[11px] text-relay-text-3">
                          {activity.author?.name ? `${activity.author.name} · ` : ""}
                          {timeAgo(activity.occurredAt)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Panel>

          <div className="grid gap-4 sm:grid-cols-2">
            <Panel title="Tasks">
              {deal.tasks.length === 0 ? (
                <Empty>No tasks on this deal.</Empty>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {deal.tasks.map((task) => (
                    <li key={task.id} className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className={cn("truncate text-[13px]", task.doneAt ? "text-relay-text-3 line-through" : "text-relay-text-1")}>
                          {task.title}
                        </p>
                        <p className="text-[11px] text-relay-text-3">
                          {task.doneAt ? `Done ${timeAgo(task.doneAt)}` : task.dueAt ? `Due ${formatDate(task.dueAt)}` : "No due date"}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
                          PRIORITY_TONE[task.priority] ?? PRIORITY_TONE.LOW,
                        )}
                      >
                        {task.priority.toLowerCase()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Email">
              {deal.emails.length === 0 ? (
                <Empty>No email on this deal.</Empty>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {deal.emails.map((email) => (
                    <li key={email.id} className="min-w-0">
                      <p className="truncate text-[13px] text-relay-text-1">{email.subject}</p>
                      <p className="line-clamp-1 text-[11.5px] text-relay-text-3">{email.snippet}</p>
                      <p className="text-[11px] text-relay-text-3">
                        {email.direction === "INBOUND" ? "From" : "To"} {email.fromName} · {timeAgo(email.sentAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Panel title="Details">
            <dl className="flex flex-col gap-3 text-[13px]">
              <Row label="Company">
                <Link href={`/companies/${deal.companyId}`} className="text-relay-text-1 hover:text-relay-text-1 hover:underline">
                  {deal.companyName}
                </Link>
                {deal.companyIndustry ? (
                  <span className="block text-[11px] text-relay-text-3">{deal.companyIndustry}</span>
                ) : null}
              </Row>
              <Row label="Contact">
                {deal.contactId ? (
                  <Link href={`/contacts/${deal.contactId}`} className="text-relay-text-1 hover:text-relay-text-1 hover:underline">
                    {deal.contactName}
                  </Link>
                ) : (
                  <span className="text-relay-text-3">No contact</span>
                )}
                {deal.contactTitle ? (
                  <span className="block text-[11px] text-relay-text-3">{deal.contactTitle}</span>
                ) : null}
              </Row>
              <Row label="Owner">
                <span className="flex items-center gap-2 text-relay-text-1">
                  <Avatar className="size-5">
                    <AvatarFallback className="text-[9px]">{initials(deal.ownerName ?? "—")}</AvatarFallback>
                  </Avatar>
                  {deal.ownerName ?? "Unassigned"}
                </span>
              </Row>
              <Row label="Close date">
                <span className="text-relay-text-1">{formatDate(deal.closeDate)}</span>
              </Row>
              <Row label="Created">
                <span className="text-relay-text-1">{formatDate(deal.createdAt)}</span>
              </Row>
              <Row label="Last activity">
                <span className="text-relay-text-1">{timeAgo(deal.lastActivityAt)}</span>
              </Row>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="surface rounded-3xl p-5">
      <h2 className="mb-3 text-[10.5px] font-medium uppercase tracking-[0.14em] text-relay-text-3">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="shrink-0 text-[11.5px] text-relay-text-3">{label}</dt>
      <dd className="min-w-0 text-right">{children}</dd>
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-[12.5px] text-relay-text-3">{children}</p>;
}

function StatusPill({ status }: { status: DealDetail["status"] }) {
  const tone = {
    OPEN: "border-relay-accent/40 bg-relay-accent-soft text-relay-text-1",
    WON: "border-relay-success/35 bg-relay-success/10 text-relay-success",
    LOST: "border-relay-danger/35 bg-relay-danger/10 text-relay-danger",
  }[status];

  return (
    <span className={cn("inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium", tone)}>
      {status === "OPEN" ? "Open" : status === "WON" ? "Won" : "Lost"}
    </span>
  );
}
