import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { DEFAULT_PAGE_SIZE, paged, type PageRequest, type Paged } from "@/lib/pagination";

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

type ContactRow = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  title: string | null;
  company_id: string | null;
  company_name: string | null;
  owner_name: string | null;
  owner_color: string | null;
  open_deals: number;
  open_pipeline: number;
  last_activity: Date | null;
};

/** Every sort ends with the unique id, so paging can never repeat or skip a row. */
const CONTACT_ORDER = {
  name: Prisma.sql`ct."firstName" ASC, ct."lastName" ASC, ct.id ASC`,
  pipeline: Prisma.sql`open_pipeline DESC, ct."firstName" ASC, ct."lastName" ASC, ct.id ASC`,
  activity: Prisma.sql`last_activity DESC NULLS LAST, ct."firstName" ASC, ct."lastName" ASC, ct.id ASC`,
} as const;

/**
 * Same contract as the companies list: one count plus one page query, both over
 * the same filters, so the pager and the rows can never disagree.
 */
export async function listContacts(
  filters: ContactFilters = {},
  request: PageRequest = { page: 1, pageSize: DEFAULT_PAGE_SIZE },
): Promise<Paged<ContactListItem>> {
  const { q, ownerId, companyId, source } = filters;
  const order = CONTACT_ORDER[filters.sort ?? "name"] ?? CONTACT_ORDER.name;
  const term = q?.trim() ? `%${q.trim()}%` : null;

  const from = Prisma.sql`
    FROM "Contact" ct
    LEFT JOIN "Company" co ON co.id = ct."companyId"
  `;

  const where = Prisma.sql`
    WHERE ct."archivedAt" IS NULL
    ${ownerId ? Prisma.sql`AND ct."ownerId" = ${ownerId}` : Prisma.empty}
    ${companyId ? Prisma.sql`AND ct."companyId" = ${companyId}` : Prisma.empty}
    ${source ? Prisma.sql`AND ct.source::text = ${source}` : Prisma.empty}
    ${
      term
        ? Prisma.sql`AND (ct."firstName" ILIKE ${term} OR ct."lastName" ILIKE ${term} OR ct.email ILIKE ${term} OR ct.title ILIKE ${term} OR co.name ILIKE ${term})`
        : Prisma.empty
    }
  `;

  const [counted] = await prisma.$queryRaw<{ count: number }[]>(Prisma.sql`
    SELECT count(*)::int AS count ${from} ${where}
  `);
  const total = Number(counted?.count ?? 0);

  const pageCount = Math.max(1, Math.ceil(total / request.pageSize));
  const page = Math.min(Math.max(1, request.page), pageCount);
  const offset = (page - 1) * request.pageSize;

  const rows =
    total === 0
      ? []
      : await prisma.$queryRaw<ContactRow[]>(Prisma.sql`
          SELECT
            ct.id,
            ct."firstName" AS first_name,
            ct."lastName" AS last_name,
            ct.email,
            ct.title,
            co.id AS company_id,
            co.name AS company_name,
            u.name AS owner_name,
            u."avatarColor" AS owner_color,
            (SELECT count(*) FROM "Deal" d WHERE d."contactId" = ct.id AND d.status = 'OPEN')::int AS open_deals,
            COALESCE((SELECT sum(d.amount) FROM "Deal" d WHERE d."contactId" = ct.id AND d.status = 'OPEN'), 0)::float8 AS open_pipeline,
            (SELECT max(d."lastActivityAt") FROM "Deal" d WHERE d."contactId" = ct.id) AS last_activity
          ${from}
          LEFT JOIN "User" u ON u.id = ct."ownerId"
          ${where}
          ORDER BY ${order}
          LIMIT ${request.pageSize} OFFSET ${offset}
        `);

  const items: ContactListItem[] = rows.map((row) => ({
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    title: row.title,
    companyId: row.company_id,
    companyName: row.company_name,
    ownerName: row.owner_name,
    ownerColor: row.owner_color ?? "slate",
    openDeals: Number(row.open_deals),
    openPipeline: Number(row.open_pipeline),
    lastActivity: row.last_activity,
  }));

  return paged(items, total, { page, pageSize: request.pageSize });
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
