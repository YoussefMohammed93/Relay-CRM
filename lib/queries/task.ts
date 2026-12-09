import { prisma } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

export type TaskFilter = "all" | "mine" | "overdue" | "done";

/** Where a task points: the deal it belongs to, or the company behind its contact. */
export type TaskLink =
  | { kind: "deal"; id: string; label: string; companyName: string | null }
  | { kind: "company"; id: string; label: string; companyName: string }
  | null;

export type TaskItem = {
  id: string;
  title: string;
  dueAt: Date | null;
  doneAt: Date | null;
  priority: string;
  ownerId: string;
  ownerName: string;
  overdue: boolean;
  link: TaskLink;
};

export type TaskCounts = {
  all: number;
  mine: number;
  overdue: number;
  done: number;
};

const TASK_ROW = {
  id: true,
  title: true,
  dueAt: true,
  doneAt: true,
  priority: true,
  ownerId: true,
  contactId: true,
  owner: { select: { name: true } },
  deal: { select: { id: true, title: true, company: { select: { id: true, name: true } } } },
} satisfies Prisma.TaskSelect;

/**
 * The task list. Open tasks come first by due date, with the undated ones
 * last; the done filter reads newest-finished first.
 */
export async function listTasks(params: {
  q?: string;
  filter?: TaskFilter;
  priority?: string;
  ownerId?: string;
  viewerId: string;
  now?: Date;
}): Promise<TaskItem[]> {
  const { q, filter = "all", priority, ownerId, viewerId } = params;
  const now = params.now ?? new Date();

  const where: Prisma.TaskWhereInput = {};
  if (filter === "done") where.doneAt = { not: null };
  else where.doneAt = null;
  if (filter === "mine") where.ownerId = viewerId;
  if (filter === "overdue") where.dueAt = { lt: now };
  // the two narrowing filters stack on top of the tab
  if (priority === "LOW" || priority === "MEDIUM" || priority === "HIGH") where.priority = priority;
  if (ownerId) where.ownerId = ownerId;

  const term = q?.trim();
  if (term) {
    const or: Prisma.TaskWhereInput[] = [
      { title: { contains: term, mode: "insensitive" } },
      { deal: { is: { title: { contains: term, mode: "insensitive" } } } },
      { deal: { is: { company: { is: { name: { contains: term, mode: "insensitive" } } } } } },
    ];
    // a task with no deal still belongs to a company through its contact
    const contacts = await prisma.contact.findMany({
      where: { company: { is: { name: { contains: term, mode: "insensitive" } } } },
      select: { id: true },
      take: 500,
    });
    if (contacts.length) or.push({ contactId: { in: contacts.map((contact) => contact.id) } });
    where.OR = or;
  }

  const rows = await prisma.task.findMany({
    where,
    orderBy:
      filter === "done"
        ? [{ doneAt: "desc" }, { title: "asc" }]
        : [{ dueAt: { sort: "asc", nulls: "last" } }, { createdAt: "desc" }],
    take: 200,
    select: TASK_ROW,
  });

  const contactIds = [...new Set(rows.map((row) => row.contactId).filter((id): id is string => Boolean(id)))];
  const contacts = contactIds.length
    ? await prisma.contact.findMany({
        where: { id: { in: contactIds } },
        select: { id: true, company: { select: { id: true, name: true } } },
      })
    : [];
  const companyByContact = new Map(contacts.map((contact) => [contact.id, contact.company]));

  return rows.map((row) => {
    const contactCompany = row.contactId ? companyByContact.get(row.contactId) : undefined;
    const link: TaskLink = row.deal
      ? {
          kind: "deal",
          id: row.deal.id,
          label: row.deal.title,
          companyName: row.deal.company?.name ?? contactCompany?.name ?? null,
        }
      : contactCompany
        ? { kind: "company", id: contactCompany.id, label: contactCompany.name, companyName: contactCompany.name }
        : null;

    return {
      id: row.id,
      title: row.title,
      dueAt: row.dueAt,
      doneAt: row.doneAt,
      priority: row.priority,
      ownerId: row.ownerId,
      ownerName: row.owner.name,
      overdue: row.doneAt === null && row.dueAt !== null && row.dueAt.getTime() < now.getTime(),
      link,
    };
  });
}

export type DealOption = { id: string; label: string };

/** The records a task can hang off, newest activity first. */
export async function taskDealOptions(): Promise<DealOption[]> {
  const deals = await prisma.deal.findMany({
    where: { status: "OPEN" },
    orderBy: { lastActivityAt: "desc" },
    take: 60,
    select: { id: true, title: true, company: { select: { name: true } } },
  });
  return deals.map((deal) => ({ id: deal.id, label: `${deal.title} · ${deal.company.name}` }));
}

/** Everyone a task can be filtered by. */
export async function taskOwners(): Promise<{ id: string; name: string }[]> {
  return prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
}

/** The four numbers the filter pills show, in one round trip. */
export async function taskCounts(viewerId: string, now = new Date()): Promise<TaskCounts> {
  const [all, mine, overdue, done] = await Promise.all([
    prisma.task.count({ where: { doneAt: null } }),
    prisma.task.count({ where: { doneAt: null, ownerId: viewerId } }),
    prisma.task.count({ where: { doneAt: null, dueAt: { lt: now } } }),
    prisma.task.count({ where: { doneAt: { not: null } } }),
  ]);
  return { all, mine, overdue, done };
}
