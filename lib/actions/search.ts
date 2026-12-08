"use server";

import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";

// /contacts/[id] arrives in checkpoint 2 and /deals/[id] in checkpoint 3.
// Until then the search must not hand back links that 404.
const CONTACTS_ROUTES_LIVE = false;
const DEALS_ROUTES_LIVE = false;

export type SearchHit = {
  id: string;
  href: string;
  label: string;
  meta: string;
  group: "Companies" | "Contacts" | "Deals";
};

/** One box, three record types. Nothing is returned until there are two characters. */
export async function searchWorkspace(raw: string): Promise<SearchHit[]> {
  const q = raw.trim();
  if (q.length < 2) return [];
  await requireUser();

  const [companies, contacts, deals] = await Promise.all([
    prisma.company.findMany({
      where: {
        archivedAt: null,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { domain: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { id: true, name: true, domain: true },
      take: 5,
      orderBy: { name: "asc" },
    }),
    prisma.contact.findMany({
      where: {
        archivedAt: null,
        OR: [
          { firstName: { contains: q, mode: "insensitive" } },
          { lastName: { contains: q, mode: "insensitive" } },
          { email: { contains: q, mode: "insensitive" } },
        ],
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        company: { select: { name: true } },
      },
      take: 5,
      orderBy: { firstName: "asc" },
    }),
    prisma.deal.findMany({
      where: {
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { company: { name: { contains: q, mode: "insensitive" } } },
        ],
      },
      select: {
        id: true,
        title: true,
        amount: true,
        stage: { select: { name: true } },
        company: { select: { name: true } },
      },
      take: 5,
      orderBy: { lastActivityAt: "desc" },
    }),
  ]);

  const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  return [
    ...companies.map<SearchHit>((c) => ({
      id: c.id,
      href: `/companies/${c.id}`,
      label: c.name,
      meta: c.domain ?? "Company",
      group: "Companies",
    })),
    ...(CONTACTS_ROUTES_LIVE ? contacts.map<SearchHit>((c) => ({
      id: c.id,
      href: `/contacts/${c.id}`,
      label: `${c.firstName} ${c.lastName}`,
      meta: c.company?.name ?? c.email,
      group: "Contacts",
    })) : []),
    ...(DEALS_ROUTES_LIVE ? deals.map<SearchHit>((d) => ({
      id: d.id,
      href: `/deals/${d.id}`,
      label: d.title,
      meta: `${d.company.name} · ${d.stage.name} · ${money.format(Number(d.amount))}`,
      group: "Deals",
    })) : []),
  ];
}
