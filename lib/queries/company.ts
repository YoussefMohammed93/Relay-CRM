import { prisma } from "@/lib/db";

export type CompanyListItem = {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  ownerName: string | null;
  ownerColor: string;
  contacts: number;
  openPipeline: number;
  won: number;
  lastActivity: Date | null;
};

export type CompanyFilters = {
  q?: string;
  ownerId?: string;
  industry?: string;
  sort?: "name" | "pipeline" | "activity";
};

export async function listCompanies(filters: CompanyFilters = {}): Promise<CompanyListItem[]> {
  const { q, ownerId, industry, sort = "name" } = filters;

  const rows = await prisma.company.findMany({
    where: {
      archivedAt: null,
      ...(ownerId ? { ownerId } : {}),
      ...(industry ? { industry } : {}),
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { domain: { contains: q, mode: "insensitive" as const } },
              { industry: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {}),
    },
    include: {
      owner: { select: { name: true, avatarColor: true } },
      _count: { select: { contacts: true } },
      deals: { select: { amount: true, status: true, lastActivityAt: true } },
    },
  });

  const items = rows.map((row) => {
    const open = row.deals.filter((d) => d.status === "OPEN");
    const won = row.deals.filter((d) => d.status === "WON");
    const lastActivity = row.deals.reduce<Date | null>((latest, deal) => {
      if (!latest || deal.lastActivityAt > latest) return deal.lastActivityAt;
      return latest;
    }, null);
    return {
      id: row.id,
      name: row.name,
      domain: row.domain,
      industry: row.industry,
      ownerName: row.owner?.name ?? null,
      ownerColor: row.owner?.avatarColor ?? "slate",
      contacts: row._count.contacts,
      openPipeline: open.reduce((sum, d) => sum + Number(d.amount), 0),
      won: won.reduce((sum, d) => sum + Number(d.amount), 0),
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
    return a.name.localeCompare(b.name);
  });

  return items;
}

export async function getCompanyDetail(id: string) {
  const company = await prisma.company.findFirst({
    where: { id, archivedAt: null },
    include: {
      owner: { select: { id: true, name: true, avatarColor: true } },
      contacts: {
        where: { archivedAt: null },
        orderBy: { firstName: "asc" },
        include: { owner: { select: { name: true, avatarColor: true } } },
      },
      deals: {
        orderBy: { lastActivityAt: "desc" },
        include: {
          stage: { select: { name: true, isClosed: true } },
          owner: { select: { name: true, avatarColor: true } },
          contact: { select: { firstName: true, lastName: true } },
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

  if (!company) return null;

  const open = company.deals.filter((d) => d.status === "OPEN");
  const won = company.deals.filter((d) => d.status === "WON");

  return {
    ...company,
    stats: {
      openPipeline: open.reduce((sum, d) => sum + Number(d.amount), 0),
      openCount: open.length,
      won: won.reduce((sum, d) => sum + Number(d.amount), 0),
      wonCount: won.length,
    },
  };
}

export async function companyFilterOptions() {
  const [owners, industries] = await Promise.all([
    prisma.user.findMany({
      where: { isDemo: false },
      select: { id: true, name: true, avatarColor: true },
      orderBy: { name: "asc" },
    }),
    prisma.company.findMany({
      where: { archivedAt: null, industry: { not: null } },
      select: { industry: true },
      distinct: ["industry"],
      orderBy: { industry: "asc" },
    }),
  ]);

  return {
    owners,
    industries: industries.map((row) => row.industry).filter((v): v is string => Boolean(v)),
  };
}
