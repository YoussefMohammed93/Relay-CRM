import { prisma } from "@/lib/db";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export type StageSlice = { id: string; name: string; value: number; count: number };
export type MonthPoint = { month: string; won: number; lost: number };
export type DashboardData = {
  openValue: number;
  openCount: number;
  weighted: number;
  wonValue: number;
  wonCount: number;
  lostCount: number;
  total: number;
  winRate: number;
  averageDeal: number;
  stageSlices: StageSlice[];
  trend: MonthPoint[];
  topOpen: { id: string; title: string; company: string; stage: string; amount: number; closeDate: Date | null }[];
  overdue: { id: string; title: string; dueAt: Date | null; priority: string; company: string | null }[];
  overdueCount: number;
  unhandled: { id: string; subject: string; fromName: string; sentAt: Date; company: string | null }[];
  unhandledCount: number;
  activity: { id: string; type: string; subject: string | null; occurredAt: Date; author: string | null; deal: string | null }[];
};

/**
 * Everything the dashboard draws, in one round trip per group rather than a
 * query per card. Six months of closed deals is the widest window the trend
 * chart needs, and the lists are capped at what the panel can show.
 */
export async function loadDashboard(): Promise<DashboardData> {
  const now = new Date();
  const since = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [stages, byStage, openAgg, wonAgg, lostCount, total, closed, topOpen, overdue, overdueCount, unhandled, unhandledCount, activity] =
    await Promise.all([
      prisma.pipelineStage.findMany({ orderBy: { position: "asc" }, select: { id: true, name: true, isClosed: true, isWon: true } }),
      prisma.deal.groupBy({ by: ["stageId"], where: { status: "OPEN" }, _sum: { amount: true }, _count: { _all: true } }),
      prisma.deal.aggregate({ where: { status: "OPEN" }, _sum: { amount: true }, _count: { _all: true } }),
      prisma.deal.aggregate({ where: { status: "WON" }, _sum: { amount: true }, _count: { _all: true } }),
      prisma.deal.count({ where: { status: "LOST" } }),
      prisma.deal.count(),
      prisma.deal.findMany({
        where: { status: { in: ["WON", "LOST"] }, updatedAt: { gte: since } },
        select: { amount: true, status: true, updatedAt: true },
      }),
      prisma.deal.findMany({
        where: { status: "OPEN" },
        orderBy: { amount: "desc" },
        take: 5,
        select: { id: true, title: true, amount: true, closeDate: true, company: { select: { name: true } }, stage: { select: { name: true } } },
      }),
      prisma.task.findMany({
        where: { doneAt: null, dueAt: { lt: now } },
        orderBy: { dueAt: "asc" },
        take: 4,
        select: { id: true, title: true, dueAt: true, priority: true, deal: { select: { company: { select: { name: true } } } } },
      }),
      prisma.task.count({ where: { doneAt: null, dueAt: { lt: now } } }),
      prisma.email.findMany({
        where: { direction: "INBOUND", handledAt: null },
        orderBy: { sentAt: "desc" },
        take: 4,
        select: { id: true, subject: true, fromName: true, sentAt: true, company: { select: { name: true } } },
      }),
      prisma.email.count({ where: { direction: "INBOUND", handledAt: null } }),
      prisma.activity.findMany({
        orderBy: { occurredAt: "desc" },
        take: 6,
        select: { id: true, type: true, subject: true, occurredAt: true, author: { select: { name: true } }, deal: { select: { title: true } } },
      }),
    ]);

  const sumByStage = new Map(byStage.map((row) => [row.stageId, row]));
  const stageSlices: StageSlice[] = stages
    .filter((stage) => !stage.isClosed)
    .map((stage) => ({
      id: stage.id,
      name: stage.name,
      value: Number(sumByStage.get(stage.id)?._sum.amount ?? 0),
      count: sumByStage.get(stage.id)?._count._all ?? 0,
    }));

  const buckets = new Map<string, MonthPoint>();
  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    buckets.set(`${date.getFullYear()}-${date.getMonth()}`, { month: MONTHS[date.getMonth()], won: 0, lost: 0 });
  }
  for (const deal of closed) {
    const key = `${deal.updatedAt.getFullYear()}-${deal.updatedAt.getMonth()}`;
    const bucket = buckets.get(key);
    if (!bucket) continue;
    if (deal.status === "WON") bucket.won += Number(deal.amount);
    else bucket.lost += Number(deal.amount);
  }

  const openValue = Number(openAgg._sum.amount ?? 0);
  const wonValue = Number(wonAgg._sum.amount ?? 0);
  const wonCount = wonAgg._count._all;
  const weighted = await weightedPipeline();

  return {
    openValue,
    openCount: openAgg._count._all,
    weighted,
    wonValue,
    wonCount,
    lostCount,
    total,
    winRate: Math.round((wonCount / Math.max(wonCount + lostCount, 1)) * 100),
    averageDeal: Math.round((wonValue + openValue) / Math.max(wonCount + openAgg._count._all, 1)),
    stageSlices,
    trend: [...buckets.values()],
    topOpen: topOpen.map((deal) => ({
      id: deal.id,
      title: deal.title,
      company: deal.company.name,
      stage: deal.stage.name,
      amount: Number(deal.amount),
      closeDate: deal.closeDate,
    })),
    overdue: overdue.map((task) => ({
      id: task.id,
      title: task.title,
      dueAt: task.dueAt,
      priority: task.priority,
      company: task.deal?.company?.name ?? null,
    })),
    overdueCount,
    unhandled: unhandled.map((email) => ({
      id: email.id,
      subject: email.subject,
      fromName: email.fromName,
      sentAt: email.sentAt,
      company: email.company?.name ?? null,
    })),
    unhandledCount,
    activity: activity.map((row) => ({
      id: row.id,
      type: row.type,
      subject: row.subject,
      occurredAt: row.occurredAt,
      author: row.author?.name ?? null,
      deal: row.deal?.title ?? null,
    })),
  };
}

/** Amount times stage probability, the number a forecast actually uses. */
async function weightedPipeline(): Promise<number> {
  const deals = await prisma.deal.findMany({ where: { status: "OPEN" }, select: { amount: true, probability: true } });
  return Math.round(deals.reduce((sum, deal) => sum + (Number(deal.amount) * deal.probability) / 100, 0));
}
