import { prisma } from "@/lib/db";

export type ContactListItem = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string | null;
  companyId: string | null;
  companyName: string | null;
  ownerName: string | null;
  ownerColor: string;
  openDeals: number;
  openPipeline: number;
  lastActivity: Date | null;
};

export type ContactFilters = {
  q?: string;
  ownerId?: string;
  companyId?: string;
  source?: string;
  sort?: "name" | "pipeline" | "activity";
};

export async function listContacts(filters: ContactFilters = {}): Promise<ContactListItem[]> {
  const { q, ownerId, companyId, source, sort = "name" } = filters;

  const rows = await prisma.contact.findMany({
    where: {
      archivedAt: null,
      ...(ownerId ? { ownerId } : {}),
      ...(companyId ? { companyId } : {}),
      ...(source ? { source: source as never } : {}),
      ...(q
        ? {
            OR: [
              { firstName: { contains: q, mode: "insensitive" as const } },
              { lastName: { contains: q, mode: "insensitive" as const } },
              { email: { contains: q, mode: "insensitive" as const } },
              { title: { contains: q, mode: "insensitive" as const } },
              { company: { name: { contains: q, mode: "insensitive" as const } } },
            ],
          }
        : {}),
    },
    include: {
      owner: { select: { name: true, avatarColor: true } },
      company: { select: { id: true, name: true } },
      deals: { select: { amount: true, status: true, lastActivityAt: true } },
    },
  });

  const items = rows.map((row) => {
    const open = row.deals.filter((d) => d.status === "OPEN");
    const lastActivity = row.deals.reduce<Date | null>((latest, deal) => {
      if (!latest || deal.lastActivityAt > latest) return deal.lastActivityAt;
      return latest;
    }, null);
    return {
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      title: row.title,
      companyId: row.company?.id ?? null,
      companyName: row.company?.name ?? null,
      ownerName: row.owner?.name ?? null,
      ownerColor: row.owner?.avatarColor ?? "slate",
      openDeals: open.length,
      openPipeline: open.reduce((sum, d) => sum + Number(d.amount), 0),
      lastActivity,
    };
  });

  items.sort((a, b) => {
    if (sort === "pipeline") return b.openPipeline - a.openPipeline;
    if (sort === "activity") {
      const at = a.lastActivity?.getTime() ?? 0;
      const bt = b.lastActivity?.getTime() ?? 0;
      return bt - at;
    }
    return `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`);
  });

  return items;
}

export async function getContactDetail(id: string) {
  const contact = await prisma.contact.findFirst({
    where: { id, archivedAt: null },
    include: {
      owner: { select: { id: true, name: true, avatarColor: true } },
      company: { select: { id: true, name: true, domain: true, industry: true } },
      deals: {
        orderBy: { lastActivityAt: "desc" },
        include: {
          stage: { select: { name: true, isClosed: true, isWon: true } },
          owner: { select: { name: true, avatarColor: true } },
          company: { select: { id: true, name: true } },
        },
      },
      activities: {
        orderBy: { occurredAt: "desc" },
        take: 20,
        include: { author: { select: { name: true, avatarColor: true } } },
      },
      emails: { orderBy: { sentAt: "desc" }, take: 10 },
    },
  });

  if (!contact) return null;

  const open = contact.deals.filter((d) => d.status === "OPEN");
  const won = contact.deals.filter((d) => d.status === "WON");

  return {
    ...contact,
    stats: {
      openPipeline: open.reduce((sum, d) => sum + Number(d.amount), 0),
      openCount: open.length,
      won: won.reduce((sum, d) => sum + Number(d.amount), 0),
      wonCount: won.length,
    },
  };
}

export async function contactFormOptions() {
  const [owners, companies, stages] = await Promise.all([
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
    prisma.pipelineStage.findMany({
      orderBy: { position: "asc" },
      select: { id: true, name: true, probability: true, isClosed: true, isWon: true },
    }),
  ]);

  return { owners, companies, stages };
}
