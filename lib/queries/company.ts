import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { DEFAULT_PAGE_SIZE, paged, type PageRequest, type Paged } from "@/lib/pagination";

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

/** One row as it comes back from the page query, before it is shaped for the UI. */
type CompanyRow = {
  id: string;
  name: string;
  domain: string | null;
  industry: string | null;
  owner_name: string | null;
  owner_color: string | null;
  contacts: number;
  open_pipeline: number;
  won: number;
  last_activity: Date | null;
};

/**
 * Every sort ends with a unique column, so a row can never land on two pages
 * (or vanish between them) when two records share the sorted value.
 */
const COMPANY_ORDER = {
  name: Prisma.sql`c.name ASC, c.id ASC`,
  pipeline: Prisma.sql`open_pipeline DESC, c.name ASC, c.id ASC`,
  activity: Prisma.sql`last_activity DESC NULLS LAST, c.name ASC, c.id ASC`,
} as const;

/**
 * Paged in the database, not in the browser: the filters, the sort and the
 * aggregates all run in one page query, and the total comes from a count over
 * the same filters so the pager knows how many pages exist.
 */
export async function listCompanies(
  filters: CompanyFilters = {},
  request: PageRequest = { page: 1, pageSize: DEFAULT_PAGE_SIZE },
): Promise<Paged<CompanyListItem>> {
  const { q, ownerId, industry } = filters;
  const order = COMPANY_ORDER[filters.sort ?? "name"] ?? COMPANY_ORDER.name;
  const term = q?.trim() ? `%${q.trim()}%` : null;

  const where = Prisma.sql`
    WHERE c."archivedAt" IS NULL
    ${ownerId ? Prisma.sql`AND c."ownerId" = ${ownerId}` : Prisma.empty}
    ${industry ? Prisma.sql`AND c.industry = ${industry}` : Prisma.empty}
    ${
      term
        ? Prisma.sql`AND (c.name ILIKE ${term} OR c.domain ILIKE ${term} OR c.industry ILIKE ${term})`
        : Prisma.empty
    }
  `;

  const [counted] = await prisma.$queryRaw<{ count: number }[]>(Prisma.sql`
    SELECT count(*)::int AS count FROM "Company" c ${where}
  `);
  const total = Number(counted?.count ?? 0);

  const pageCount = Math.max(1, Math.ceil(total / request.pageSize));
  const page = Math.min(Math.max(1, request.page), pageCount);
  const offset = (page - 1) * request.pageSize;

  const rows =
    total === 0
      ? []
      : await prisma.$queryRaw<CompanyRow[]>(Prisma.sql`
          SELECT
            c.id,
            c.name,
            c.domain,
            c.industry,
            u.name AS owner_name,
            u."avatarColor" AS owner_color,
            (SELECT count(*) FROM "Contact" ct WHERE ct."companyId" = c.id)::int AS contacts,
            COALESCE((SELECT sum(d.amount) FROM "Deal" d WHERE d."companyId" = c.id AND d.status = 'OPEN'), 0)::float8 AS open_pipeline,
            COALESCE((SELECT sum(d.amount) FROM "Deal" d WHERE d."companyId" = c.id AND d.status = 'WON'), 0)::float8 AS won,
            (SELECT max(d."lastActivityAt") FROM "Deal" d WHERE d."companyId" = c.id) AS last_activity
          FROM "Company" c
          LEFT JOIN "User" u ON u.id = c."ownerId"
          ${where}
          ORDER BY ${order}
          LIMIT ${request.pageSize} OFFSET ${offset}
        `);

  const items: CompanyListItem[] = rows.map((row) => ({
    id: row.id,
    name: row.name,
    domain: row.domain,
    industry: row.industry,
    ownerName: row.owner_name,
    ownerColor: row.owner_color ?? "slate",
    contacts: Number(row.contacts),
    openPipeline: Number(row.open_pipeline),
    won: Number(row.won),
    lastActivity: row.last_activity,
  }));

  return paged(items, total, { page, pageSize: request.pageSize });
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
