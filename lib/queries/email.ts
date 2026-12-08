import { prisma } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";

export type InboxFilter = "all" | "unread" | "mine";

export type InboxItem = {
  id: string;
  fromName: string;
  fromAddress: string;
  companyName: string | null;
  subject: string;
  snippet: string;
  sentAt: Date;
  read: boolean;
  handled: boolean;
  assigneeName: string | null;
  dealTitle: string | null;
};

export type InboxCounts = {
  all: number;
  unread: number;
  mine: number;
  unhandled: number;
};

const INBOX_ROW = {
  id: true,
  fromName: true,
  fromAddress: true,
  subject: true,
  snippet: true,
  sentAt: true,
  readAt: true,
  handledAt: true,
  company: { select: { name: true } },
  deal: { select: { title: true } },
  assignee: { select: { name: true } },
} satisfies Prisma.EmailSelect;

/** Inbound mail, newest first, narrowed by the search box and the active filter. */
export async function listInbox(params: {
  q?: string;
  filter?: InboxFilter;
  viewerId: string;
}): Promise<InboxItem[]> {
  const { q, filter = "all", viewerId } = params;

  const where: Prisma.EmailWhereInput = { direction: "INBOUND" };
  if (filter === "unread") where.readAt = null;
  if (filter === "mine") where.assigneeId = viewerId;

  const term = q?.trim();
  if (term) {
    where.OR = [
      { subject: { contains: term, mode: "insensitive" } },
      { fromName: { contains: term, mode: "insensitive" } },
      { fromAddress: { contains: term, mode: "insensitive" } },
      { snippet: { contains: term, mode: "insensitive" } },
      { company: { is: { name: { contains: term, mode: "insensitive" } } } },
      { contact: { is: { firstName: { contains: term, mode: "insensitive" } } } },
      { contact: { is: { lastName: { contains: term, mode: "insensitive" } } } },
    ];
  }

  const rows = await prisma.email.findMany({
    where,
    orderBy: [{ sentAt: "desc" }, { id: "desc" }],
    take: 200,
    select: INBOX_ROW,
  });

  return rows.map((row) => ({
    id: row.id,
    fromName: row.fromName,
    fromAddress: row.fromAddress,
    companyName: row.company?.name ?? null,
    subject: row.subject,
    snippet: row.snippet,
    sentAt: row.sentAt,
    read: row.readAt !== null,
    handled: row.handledAt !== null,
    assigneeName: row.assignee?.name ?? null,
    dealTitle: row.deal?.title ?? null,
  }));
}

/** The four numbers the filters and the sidebar badge need, in one round trip. */
export async function inboxCounts(viewerId: string): Promise<InboxCounts> {
  const [all, unread, mine, unhandled] = await Promise.all([
    prisma.email.count({ where: { direction: "INBOUND" } }),
    prisma.email.count({ where: { direction: "INBOUND", readAt: null } }),
    prisma.email.count({ where: { direction: "INBOUND", assigneeId: viewerId } }),
    prisma.email.count({ where: { direction: "INBOUND", handledAt: null } }),
  ]);
  return { all, unread, mine, unhandled };
}

export type InboxMessage = {
  id: string;
  fromName: string;
  fromAddress: string;
  toAddress: string;
  subject: string;
  body: string;
  sentAt: Date;
  read: boolean;
  handled: boolean;
  assigneeId: string | null;
  assigneeName: string | null;
  contact: { id: string; name: string; email: string } | null;
  company: { id: string; name: string } | null;
  deal: { id: string; title: string; amount: number; stageName: string } | null;
};

/** One message with everything the panel shows beside it. */
export async function getMessage(id: string): Promise<InboxMessage | null> {
  const row = await prisma.email.findUnique({
    where: { id },
    select: {
      id: true,
      fromName: true,
      fromAddress: true,
      toAddress: true,
      subject: true,
      body: true,
      sentAt: true,
      readAt: true,
      handledAt: true,
      assigneeId: true,
      assignee: { select: { name: true } },
      contact: { select: { id: true, firstName: true, lastName: true, email: true } },
      company: { select: { id: true, name: true } },
      deal: { select: { id: true, title: true, amount: true, stage: { select: { name: true } } } },
    },
  });
  if (!row) return null;

  return {
    id: row.id,
    fromName: row.fromName,
    fromAddress: row.fromAddress,
    toAddress: row.toAddress,
    subject: row.subject,
    body: row.body,
    sentAt: row.sentAt,
    read: row.readAt !== null,
    handled: row.handledAt !== null,
    assigneeId: row.assigneeId,
    assigneeName: row.assignee?.name ?? null,
    contact: row.contact
      ? {
          id: row.contact.id,
          name: `${row.contact.firstName} ${row.contact.lastName}`,
          email: row.contact.email,
        }
      : null,
    company: row.company ? { id: row.company.id, name: row.company.name } : null,
    deal: row.deal
      ? {
          id: row.deal.id,
          title: row.deal.title,
          amount: Number(row.deal.amount),
          stageName: row.deal.stage?.name ?? "No stage",
        }
      : null,
  };
}

export type MessageActivity = {
  id: string;
  type: string;
  subject: string | null;
  occurredAt: Date;
  authorName: string | null;
};

/** The recent activity on whatever this message is attached to. */
export async function messageActivity(message: InboxMessage, take = 6): Promise<MessageActivity[]> {
  const or: Prisma.ActivityWhereInput[] = [];
  if (message.deal) or.push({ dealId: message.deal.id });
  if (message.contact) or.push({ contactId: message.contact.id });
  if (message.company) or.push({ companyId: message.company.id });
  if (!or.length) return [];

  const rows = await prisma.activity.findMany({
    where: { OR: or },
    orderBy: { occurredAt: "desc" },
    take,
    select: { id: true, type: true, subject: true, occurredAt: true, author: { select: { name: true } } },
  });

  return rows.map((row) => ({
    id: row.id,
    type: row.type,
    subject: row.subject,
    occurredAt: row.occurredAt,
    authorName: row.author?.name ?? null,
  }));
}

/** Everyone a message can be assigned to. */
export async function assignableUsers(): Promise<{ id: string; name: string }[]> {
  return prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
}
