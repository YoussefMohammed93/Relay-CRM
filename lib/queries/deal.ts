import { prisma } from "@/lib/db";

export type DealListItem = {
  id: string;
  title: string;
  amount: number;
  currency: string;
  status: "OPEN" | "WON" | "LOST";
  probability: number;
  closeDate: Date | null;
  lastActivityAt: Date;
  stageId: string;
  stageName: string;
  stagePosition: number;
  isWon: boolean;
  isClosed: boolean;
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
  companyId?: string;
  stageId?: string;
  status?: "OPEN" | "WON" | "LOST";
  sort?: "activity" | "amount" | "close" | "name";
};

const DEAL_INCLUDE = {
  stage: { select: { id: true, name: true, position: true, isWon: true, isClosed: true } },
  company: { select: { id: true, name: true } },
  contact: { select: { id: true, firstName: true, lastName: true } },
  owner: { select: { id: true, name: true, avatarColor: true } },
} as const;

type DealRow = {
  id: string;
  title: string;
  amount: unknown;
  currency: string;
  status: string;
  probability: number;
  closeDate: Date | null;
  lastActivityAt: Date;
  stage: { id: string; name: string; position: number; isWon: boolean; isClosed: boolean };
  company: { id: string; name: string };
  contact: { id: string; firstName: string; lastName: string } | null;
  owner: { id: string; name: string | null; avatarColor: string | null } | null;
};

function toItem(row: DealRow): DealListItem {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status as DealListItem["status"],
    probability: row.probability,
    closeDate: row.closeDate,
    lastActivityAt: row.lastActivityAt,
    stageId: row.stage.id,
    stageName: row.stage.name,
    stagePosition: row.stage.position,
    isWon: row.stage.isWon,
    isClosed: row.stage.isClosed,
    companyId: row.company.id,
    companyName: row.company.name,
    contactId: row.contact?.id ?? null,
    contactName: row.contact ? `${row.contact.firstName} ${row.contact.lastName}` : null,
    ownerId: row.owner?.id ?? "",
    ownerName: row.owner?.name ?? null,
    ownerColor: row.owner?.avatarColor ?? "slate",
  };
}

export async function listDeals(filters: DealFilters = {}): Promise<DealListItem[]> {
  const { q, ownerId, companyId, stageId, status, sort = "activity" } = filters;

  const rows = (await prisma.deal.findMany({
    where: {
      ...(ownerId ? { ownerId } : {}),
      ...(companyId ? { companyId } : {}),
      ...(stageId ? { stageId } : {}),
      ...(status ? { status } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" as const } },
              { company: { name: { contains: q, mode: "insensitive" as const } } },
              { contact: { firstName: { contains: q, mode: "insensitive" as const } } },
              { contact: { lastName: { contains: q, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    },
    include: DEAL_INCLUDE,
  })) as unknown as DealRow[];

  const items = rows.map(toItem);

  items.sort((a, b) => {
    if (sort === "amount") return b.amount - a.amount;
    if (sort === "close") {
      const at = a.closeDate?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const bt = b.closeDate?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return at - bt;
    }
    if (sort === "name") return a.title.localeCompare(b.title);
    return b.lastActivityAt.getTime() - a.lastActivityAt.getTime();
  });

  return items;
}

export async function pipelineStages() {
  return prisma.pipelineStage.findMany({
    orderBy: { position: "asc" },
    select: { id: true, name: true, position: true, probability: true, isClosed: true, isWon: true },
  });
}

export async function dealFilterOptions() {
  const [owners, companies, contacts] = await Promise.all([
    prisma.user.findMany({
      where: { isDemo: false },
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
  const row = (await prisma.deal.findUnique({
    where: { id },
    include: {
      ...DEAL_INCLUDE,
      company: { select: { id: true, name: true, domain: true } },
      activities: {
        orderBy: { occurredAt: "desc" },
        take: 25,
        include: { author: { select: { name: true, avatarColor: true } } },
      },
      tasks: { orderBy: { dueAt: "asc" }, take: 10 },
      emails: { orderBy: { sentAt: "desc" }, take: 10 },
    },
  })) as unknown as (DealRow & {
    company: { id: string; name: string; domain: string | null };
    activities: {
      id: string;
      type: string;
      subject: string | null;
      body: string | null;
      occurredAt: Date;
      author: { name: string | null; avatarColor: string | null } | null;
    }[];
    tasks: { id: string; title: string; dueAt: Date; priority: string; completedAt: Date | null }[];
    emails: { id: string; subject: string; snippet: string; sentAt: Date; direction: string; fromAddress: string; toAddress: string }[];
  }) | null;

  if (!row) return null;
  return { ...toItem(row), domain: row.company.domain, activities: row.activities, tasks: row.tasks, emails: row.emails };
}
