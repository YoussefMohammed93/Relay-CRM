import Link from "next/link";

import { requireUser } from "@/lib/auth/session";
import { listTasks, taskCounts, type TaskFilter } from "@/lib/queries/task";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { TasksToolbar } from "@/components/tasks/tasks-toolbar";
import { TaskList } from "@/components/tasks/task-list";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; filter?: string }>;

const FILTERS: TaskFilter[] = ["all", "mine", "overdue", "done"];

export default async function TasksPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const filter = FILTERS.includes(params.filter as TaskFilter) ? (params.filter as TaskFilter) : "all";

  const [items, counts] = await Promise.all([
    listTasks({ q: params.q, filter, viewerId: user.id }),
    taskCounts(user.id),
  ]);

  const filtered = Boolean(params.q || filter !== "all");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Tasks"
        subtitle="Everything the team owes a customer, what is late, and what is already closed."
      />

      <TasksToolbar counts={counts} />

      {items.length === 0 ? (
        <EmptyState
          title={filtered ? "Nothing matches that" : "No tasks yet"}
          body={
            filtered
              ? "Clear the search or switch back to All. Filters live in the URL, so this view is shareable as it stands."
              : "Tasks created on a deal, or from a message in the Inbox, collect here with their due date and owner."
          }
          action={
            filtered ? (
              <Button variant="outline" size="sm" render={<Link href="/tasks" />}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <TaskList items={items} />
      )}
    </div>
  );
}
