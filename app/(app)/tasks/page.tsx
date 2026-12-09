import type { Metadata } from "next";
import Link from "next/link";

import { requireUser } from "@/lib/auth/session";
import { listTasks, taskCounts, taskDealOptions, taskOwners, type TaskFilter } from "@/lib/queries/task";
import { PageHeader, EmptyState } from "@/components/shell/page-header";
import { TasksToolbar } from "@/components/tasks/tasks-toolbar";
import { TaskList } from "@/components/tasks/task-list";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Tasks",
  description: "What is due, what is late and what has been done, across every deal and contact.",
  path: "/tasks",
});

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; filter?: string; priority?: string; owner?: string }>;

const FILTERS: TaskFilter[] = ["all", "mine", "overdue", "done"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];

export default async function TasksPage({ searchParams }: { searchParams: SearchParams }) {
  const user = await requireUser();
  const params = await searchParams;

  const filter = FILTERS.includes(params.filter as TaskFilter) ? (params.filter as TaskFilter) : "all";
  const priority = PRIORITIES.includes(params.priority ?? "") ? params.priority : undefined;
  const ownerId = params.owner || undefined;

  const [items, counts, owners, deals] = await Promise.all([
    listTasks({ q: params.q, filter, priority, ownerId, viewerId: user.id }),
    taskCounts(user.id),
    taskOwners(),
    taskDealOptions(),
  ]);

  const filtered = Boolean(params.q || filter !== "all" || priority || ownerId);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Tasks"
        subtitle="Everything the team owes a customer, what is late, and what is already closed."
        action={<TaskDialog mode="create" owners={owners} deals={deals} viewerId={user.id} />}
      />

      <TasksToolbar counts={counts} owners={owners} />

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
        <TaskList items={items} owners={owners} deals={deals} viewerId={user.id} />
      )}
    </div>
  );
}
