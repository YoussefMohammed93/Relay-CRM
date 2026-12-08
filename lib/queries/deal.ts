import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";

export type DealStatus = "OPEN" | "WON" | "LOST";
export type DealSort = "activity" | "amount" | "close" | "name";

export type PipelineStage = {
  id: string;
  name: string;
  position: number;
  probability: number;
  isClosed: boolean;
  isWon: boolean;
};

/** One deal as the board and the cards render it. */
export type DealCardData = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  status: DealStatus;
  probability: number;
  closeDate: Date | null;
  lastActivityAt: Date;
  stageId: string;
  stageName: string;
  companyId: string;
  companyName: string;
  contactId: string | null;
  contactName: string | null;
  ownerId: string;
  ownerName: string | null;
  ownerColor: string;
};

export type DealFilters = {
  q?: string;
  ownerId?: string;
  stageId?: string;
  status?: DealStatus;
  sort?: DealSort;
};

const CARD_INCLUDE = {
  stage: { select: { id: true, name: true } },
  company: { select: { id: true, name: true } },
  contact: { select: { id: true, firstName: true, lastName: true } },
  owner: { select: { id: true, name: true, avatarColor: true } },
} as const;

type CardRow = {
  id: string;
  title: string;
  amount: unknown;
  currency: string;
  status: string;
  probability: number;
  closeDate: Date | null;
  lastActivityAt: Date;
  stage: { id: string; name: string };
  company: { id: string; name: string };
  contact: { id: string; firstName: string; lastName: string } | null;
  owner: { id: string; name: string | null; avatarColor: string | null } | null;
};

function toCard(row: CardRow): DealCardData {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status as DealStatus,
    probability: row.probability,
    closeDate: row.closeDate,
    lastActivityAt: row.lastActivityAt,
    stageId: row.stage.id,
    stageName: row.stage.name,
    companyId: row.company.id,
    companyName: row.company.name,
    contactId: row.contact?.id ?? null,
    contactName: row.contact ? `${row.contact.firstName} ${row.contact.lastName}` : null,
    ownerId: row.owner?.id ?? "",
    ownerName: row.owner?.name ?? null,
    ownerColor: row.owner?.avatarColor ?? "slate",
  };
}

/**
 * Every order ends with the id, so two deals that share an amount or a date
 * always come back in the same order instead of shuffling between renders.
 */
const ORDER: Record<DealSort, Prisma.DealOrderByWithRelationInput[]> = {
  activity: [{ lastActivityAt: "desc" }, { id: "asc" }],
  amount: [{ amount: "desc" }, { id: "asc" }],
  close: [{ closeDate: { sort: "asc", nulls: "last" } }, { id: "asc" }],
  name: [{ title: "asc" }, { id: "asc" }],
};

/**
 * The board is one query, not one per column: the columns are a group-by of
 * the same rows, so a column total can never disagree with the cards in it.
 */
export async function listDeals(filters: DealFilters = {}): Promise<DealCardData[]> {
  const term = filters.q?.trim();

  const rows = await prisma.deal.findMany({
    where: {
      ...(filters.ownerId ? { ownerId: filters.ownerId } : {}),
      ...(filters.stageId ? { stageId: filters.stageId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(term
        ? {
            OR: [
              { title: { contains: term, mode: "insensitive" as const } },
              { company: { name: { contains: term, mode: "insensitive" as const } } },
              { contact: { firstName: { contains: term, mode: "insensitive" as const } } },
              { contact: { lastName: { contains: term, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    },
    include: CARD_INCLUDE,
    orderBy: ORDER[filters.sort ?? "activity"],
  });

  return rows.map((row) => toCard(row as CardRow));
}

export async function pipelineStages(): Promise<PipelineStage[]> {
  return prisma.pipelineStage.findMany({
    orderBy: { position: "asc" },
    select: { id: true, name: true, position: true, probability: true, isClosed: true, isWon: true },
  });
}

export async function dealFilterOptions() {
  const [owners, companies, contacts] = await Promise.all([
    prisma.user.findMany({
      select: { id: true, name: true, avatarColor: true },
      orderBy: { name: "asc" },
    }),
    prisma.company.findMany({
      where: { archivedAt: null },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.contact.findMany({
      where: { archivedAt: null },
      select: { id: true, firstName: true, lastName: true, companyId: true },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
    }),
  ]);

  return {
    owners,
    companies,
    contacts: contacts.map((contact) => ({
      id: contact.id,
      name: `${contact.firstName} ${contact.lastName}`,
      companyId: contact.companyId,
    })),
  };
}

export async function getDealDetail(id: string) {
  const row = await prisma.deal.findUnique({
    where: { id },
    include: {
      ...CARD_INCLUDE,
      company: { select: { id: true, name: true, domain: true, industry: true } },
      contact: { select: { id: true, firstName: true, lastName: true, email: true, title: true } },
      activities: {
        orderBy: { occurredAt: "desc" },
        take: 20,
        include: { author: { select: { name: true, avatarColor: true } } },
      },
      tasks: {
        orderBy: [{ doneAt: "asc" }, { dueAt: "asc" }],
        take: 8,
        select: { id: true, title: true, dueAt: true, doneAt: true, priority: true },
      },
      emails: {
        orderBy: { sentAt: "desc" },
        take: 6,
        select: { id: true, subject: true, snippet: true, sentAt: true, direction: true, fromName: true },
      },
    },
  });

  if (!row) return null;

  return {
    ...toCard(row as CardRow),
    companyDomain: row.company.domain,
    companyIndustry: row.company.industry,
    contactEmail: row.contact?.email ?? null,
    contactTitle: row.contact?.title ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    activities: row.activities,
    tasks: row.tasks,
    emails: row.emails,
  };
}

export type DealDetail = NonNullable<Awaited<ReturnType<typeof getDealDetail>>>;
