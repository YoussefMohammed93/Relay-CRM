import { prisma } from "@/lib/db";

export type WorkspaceSettings = { companyName: string; currency: string };

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "REP";
  isDemo: boolean;
  deals: number;
  tasks: number;
};

export type StageRow = {
  id: string;
  name: string;
  probability: number;
  position: number;
  isClosed: boolean;
  isWon: boolean;
  deals: number;
};

/** One workspace row, created on first read so the page never has to guard. */
export async function getWorkspace(): Promise<WorkspaceSettings> {
  const existing = await prisma.workspace.findUnique({
    where: { id: "workspace" },
    select: { companyName: true, currency: true },
  });
  if (existing) return existing;
  const created = await prisma.workspace.upsert({
    where: { id: "workspace" },
    update: {},
    create: { id: "workspace" },
    select: { companyName: true, currency: true },
  });
  return created;
}

export async function listTeam(): Promise<TeamMember[]> {
  const users = await prisma.user.findMany({
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isDemo: true,
      _count: { select: { deals: true, tasks: true } },
    },
  });
  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    isDemo: user.isDemo,
    deals: user._count.deals,
    tasks: user._count.tasks,
  }));
}

export async function listStages(): Promise<StageRow[]> {
  const stages = await prisma.pipelineStage.findMany({
    orderBy: { position: "asc" },
    select: {
      id: true,
      name: true,
      probability: true,
      position: true,
      isClosed: true,
      isWon: true,
      _count: { select: { deals: true } },
    },
  });
  return stages.map((stage) => ({
    id: stage.id,
    name: stage.name,
    probability: stage.probability,
    position: stage.position,
    isClosed: stage.isClosed,
    isWon: stage.isWon,
    deals: stage._count.deals,
  }));
}
