import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EditTaskButton } from "@/components/tasks/task-dialog";
import { TaskDoneButton } from "@/components/tasks/task-done-button";
import { cn } from "@/lib/utils";
import { formatDay, initials, timeAgo } from "@/lib/format";
import type { DealOption, TaskItem } from "@/lib/queries/task";

const PRIORITY_TONE: Record<string, string> = {
  HIGH: "border-relay-danger/35 bg-relay-danger/10 text-relay-danger",
  MEDIUM: "border-relay-warning/35 bg-relay-warning/10 text-relay-warning",
  LOW: "border-relay-hairline bg-relay-raised text-relay-text-2",
};

function hrefFor(item: TaskItem): string | null {
  if (!item.link) return null;
  return item.link.kind === "deal" ? `/deals/${item.link.id}` : `/companies/${item.link.id}`;
}

function Due({ item }: { item: TaskItem }) {
  if (item.doneAt) {
    return <span className="text-relay-text-3">Done {timeAgo(item.doneAt)}</span>;
  }
  if (!item.dueAt) return <span className="text-relay-text-3">No date</span>;
  return (
    <span className={item.overdue ? "font-medium text-relay-danger" : "text-relay-text-2"}>
      {formatDay(item.dueAt)}
      {item.overdue ? <span className="ml-1.5 text-[11px] uppercase tracking-[0.06em]">late</span> : null}
    </span>
  );
}

function Linked({ item }: { item: TaskItem }) {
  if (!item.link) return <span className="text-relay-text-3">No record</span>;
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-relay-text-2">{item.link.label}</span>
      {item.link.kind === "deal" && item.link.companyName ? (
        <span className="truncate text-[11.5px] text-relay-text-3">{item.link.companyName}</span>
      ) : null}
    </span>
  );
}

/**
 * One task list: a table from md up, the same rows as cards on a phone.
 * Clicking a row opens the deal or company it belongs to; the done control
 * sits above the row link so it stays its own target.
 */
export function TaskList({
  items,
  owners,
  deals,
  viewerId,
}: {
  items: TaskItem[];
  owners: { id: string; name: string }[];
  deals: DealOption[];
  viewerId: string;
}) {
  const draftFor = (item: TaskItem) => ({
    id: item.id,
    title: item.title,
    dueAt: item.dueAt ? new Date(item.dueAt).toISOString() : null,
    priority: item.priority,
    ownerId: item.ownerId,
    dealId: item.link?.kind === "deal" ? item.link.id : null,
  });
  return (
    <>
      <div className="flex flex-col gap-2 md:hidden">
        {items.map((item) => {
          const href = hrefFor(item);
          return (
            <div
              key={item.id}
              className="relative flex flex-col gap-2 rounded-2xl border border-relay-card-border bg-relay-card-fill px-4 py-3 md:bg-relay-card-fill-md"
            >
              <div className="flex items-start justify-between gap-3">
                {href ? (
                  <Link
                    href={href}
                    className="group flex min-w-0 items-center gap-1.5 text-[14px] font-medium text-relay-text-1 after:absolute after:inset-0 after:content-['']"
                  >
                    <span className={cn("truncate", item.doneAt ? "text-relay-text-3 line-through" : undefined)}>
                      {item.title}
                    </span>
                    <ArrowUpRight
                      size={13}
                      weight="bold"
                      aria-hidden
                      className="shrink-0 text-relay-text-3 group-hover:text-relay-text-1"
                    />
                  </Link>
                ) : (
                  <p
                    className={cn(
                      "min-w-0 text-[14px] font-medium",
                      item.doneAt ? "text-relay-text-3 line-through" : "text-relay-text-1",
                    )}
                  >
                    {item.title}
                  </p>
                )}
                <span
                  className={cn(
                    "shrink-0 rounded-full border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
                    PRIORITY_TONE[item.priority] ?? PRIORITY_TONE.LOW,
                  )}
                >
                  {item.priority.toLowerCase()}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-relay-text-3">
                <span className="truncate text-relay-text-2">{href ? item.link?.label : "No record"}</span>
                <span aria-hidden className="text-relay-text-3/60">·</span>
                <span className={item.overdue ? "font-medium text-relay-danger" : undefined}>
                  {item.doneAt ? `Done ${timeAgo(item.doneAt)}` : item.dueAt ? `Due ${formatDay(item.dueAt)}` : "No date"}
                </span>
                <span aria-hidden className="text-relay-text-3/60">·</span>
                <span className="truncate">{item.ownerName}</span>
              </div>

              {/* the controls sit above the card link so a tap on them never opens the record */}
              <div className="relative z-10 mt-0.5 flex w-fit items-center gap-1.5">
                <TaskDoneButton id={item.id} done={Boolean(item.doneAt)} />
                <EditTaskButton
                  task={draftFor(item)}
                  owners={owners}
                  deals={deals}
                  viewerId={viewerId}
                  title={item.title}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="surface hidden overflow-hidden rounded-2xl border border-relay-card-border md:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-relay-hairline text-left text-[11px] uppercase tracking-[0.12em] text-relay-text-3">
              <th className="px-4 py-3 font-medium">Task</th>
              <th className="px-4 py-3 font-medium">Linked to</th>
              <th className="px-4 py-3 font-medium">Due</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Priority</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Owner</th>
              <th className="px-4 py-3 text-right font-medium">Done</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const href = hrefFor(item);
              return (
                <tr
                  key={item.id}
                  className="relative border-b border-relay-hairline-soft transition-colors last:border-0 hover:bg-relay-raised-hover"
                >
                  <td className="max-w-[320px] px-4 py-3">
                    {href ? (
                      <Link
                        href={href}
                        className="group flex min-w-0 flex-col after:absolute after:inset-0 after:content-['']"
                      >
                        <span
                          className={cn(
                            "truncate font-medium group-hover:text-relay-text-1",
                            item.doneAt ? "text-relay-text-3 line-through" : "text-relay-text-1",
                          )}
                        >
                          {item.title}
                        </span>
                      </Link>
                    ) : (
                      <span
                        className={cn(
                          "block truncate font-medium",
                          item.doneAt ? "text-relay-text-3 line-through" : "text-relay-text-1",
                        )}
                      >
                        {item.title}
                      </span>
                    )}
                  </td>
                  <td className="max-w-[240px] px-4 py-3">
                    <Linked item={item} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[13px]">
                    <Due item={item} />
                  </td>
                  <td className="hidden px-4 py-3 lg:table-cell">
                    <span
                      className={cn(
                        "rounded-full border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em]",
                        PRIORITY_TONE[item.priority] ?? PRIORITY_TONE.LOW,
                      )}
                    >
                      {item.priority.toLowerCase()}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 lg:table-cell">
                    <span className="flex items-center gap-2 text-[13px] text-relay-text-2">
                      <Avatar className="size-6 shrink-0">
                        <AvatarFallback className="text-[9.5px]">{initials(item.ownerName)}</AvatarFallback>
                      </Avatar>
                      <span className="truncate">{item.ownerName}</span>
                    </span>
                  </td>
                  <td className="relative z-10 px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <EditTaskButton
                        task={draftFor(item)}
                        owners={owners}
                        deals={deals}
                        viewerId={viewerId}
                        title={item.title}
                      />
                      <TaskDoneButton id={item.id} done={Boolean(item.doneAt)} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
