"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "@/lib/db";
import { PermissionError, requireCan } from "@/lib/auth/guard";
import { requireUser } from "@/lib/auth/session";
import { assertDemoWorkspace } from "@/lib/demo-workspace";
import { seedDatabase } from "@/lib/seed";
import { fieldErrors, type ActionResult } from "@/lib/schemas/common";

function failure(error: unknown): ActionResult {
  if (error instanceof PermissionError) return { ok: false, error: error.message };
  console.error("[settings action]", error);
  return { ok: false, error: "Something went wrong. Try again." };
}

const profileSchema = z.object({
  name: z.string().trim().min(2, "Name needs at least two characters.").max(80, "That name is too long."),
  email: z.string().trim().toLowerCase().email("That email does not look right."),
});

/** Name and email on the signed-in account. Everyone may edit their own. */
export async function updateProfile(input: { name: string; email: string }): Promise<ActionResult> {
  try {
    const user = await requireCan("profile:update");
    const parsed = profileSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Check the fields below.", fieldErrors: fieldErrors(parsed.error) };
    }
    const taken = await prisma.user.findFirst({
      where: { email: parsed.data.email, NOT: { id: user.id } },
      select: { id: true },
    });
    if (taken) {
      return {
        ok: false,
        error: "That email is already on another account.",
        fieldErrors: { email: "That email is already on another account." },
      };
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { name: parsed.data.name, email: parsed.data.email },
    });
    revalidatePath("/settings");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password."),
    next: z.string().min(8, "Use at least 8 characters.").max(72, "That password is too long."),
    confirm: z.string().min(1, "Repeat the new password."),
  })
  .refine((value) => value.next === value.confirm, {
    message: "The two new passwords do not match.",
    path: ["confirm"],
  });

export async function changePassword(input: {
  current: string;
  next: string;
  confirm: string;
}): Promise<ActionResult> {
  try {
    const user = await requireCan("profile:update");
    const parsed = passwordSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Check the fields below.", fieldErrors: fieldErrors(parsed.error) };
    }
    const record = await prisma.user.findUnique({
      where: { id: user.id },
      select: { passwordHash: true },
    });
    if (!record?.passwordHash) {
      return { ok: false, error: "This account has no password set." };
    }
    const matches = await bcrypt.compare(parsed.data.current, record.passwordHash);
    if (!matches) {
      return {
        ok: false,
        error: "That is not your current password.",
        fieldErrors: { current: "That is not your current password." },
      };
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await bcrypt.hash(parsed.data.next, 10) },
    });
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Admin or member. This is what decides who can write, so only an admin sets it. */
export async function setMemberRole(userId: string, role: "ADMIN" | "REP"): Promise<ActionResult> {
  try {
    const actor = await requireCan("team:manage");
    if (!["ADMIN", "REP"].includes(role)) return { ok: false, error: "That is not a role." };

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, name: true },
    });
    if (!target) return { ok: false, error: "That person is no longer in the workspace." };

    if (target.role === "ADMIN" && role !== "ADMIN") {
      const admins = await prisma.user.count({ where: { role: "ADMIN" } });
      if (admins <= 1) {
        return { ok: false, error: "The workspace needs at least one admin, so this one stays." };
      }
      if (target.id === actor.id) {
        return { ok: false, error: "You cannot remove your own admin access." };
      }
    }

    await prisma.user.update({ where: { id: userId }, data: { role } });
    revalidatePath("/settings");
    return { ok: true, id: userId };
  } catch (error) {
    return failure(error);
  }
}

const workspaceSchema = z.object({
  companyName: z.string().trim().min(2, "Give the workspace a name.").max(80, "That name is too long."),
  currency: z.enum(["USD", "EUR", "GBP", "EGP", "AED", "SAR"]),
});

export async function updateWorkspace(input: {
  companyName: string;
  currency: string;
}): Promise<ActionResult> {
  try {
    await requireCan("workspace:manage");
    const parsed = workspaceSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Check the fields below.", fieldErrors: fieldErrors(parsed.error) };
    }
    await prisma.workspace.upsert({
      where: { id: "workspace" },
      update: parsed.data,
      create: { id: "workspace", ...parsed.data },
    });
    revalidatePath("/settings");
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

const stageSchema = z.object({
  name: z.string().trim().min(2, "Name the stage.").max(40, "That name is too long."),
  probability: z.coerce.number().int().min(0, "0 to 100.").max(100, "0 to 100."),
});

export async function createStage(input: { name: string; probability: number }): Promise<ActionResult> {
  try {
    await requireCan("pipeline:manage");
    const parsed = stageSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Check the fields below.", fieldErrors: fieldErrors(parsed.error) };
    }
    const last = await prisma.pipelineStage.findFirst({ orderBy: { position: "desc" }, select: { position: true } });
    const stage = await prisma.pipelineStage.create({
      data: { ...parsed.data, position: (last?.position ?? -1) + 1 },
      select: { id: true },
    });
    revalidatePath("/settings");
    revalidatePath("/deals");
    return { ok: true, id: stage.id };
  } catch (error) {
    return failure(error);
  }
}

export async function updateStage(input: {
  id: string;
  name: string;
  probability: number;
}): Promise<ActionResult> {
  try {
    await requireCan("pipeline:manage");
    const parsed = stageSchema.safeParse(input);
    if (!parsed.success) {
      return { ok: false, error: "Check the fields below.", fieldErrors: fieldErrors(parsed.error) };
    }
    await prisma.pipelineStage.update({
      where: { id: input.id },
      data: { name: parsed.data.name, probability: parsed.data.probability },
    });
    revalidatePath("/settings");
    revalidatePath("/deals");
    return { ok: true, id: input.id };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteStage(id: string): Promise<ActionResult> {
  try {
    await requireCan("pipeline:manage");
    const [stage, total] = await Promise.all([
      prisma.pipelineStage.findUnique({ where: { id }, select: { id: true, _count: { select: { deals: true } } } }),
      prisma.pipelineStage.count(),
    ]);
    if (!stage) return { ok: false, error: "That stage is already gone." };
    if (total <= 1) return { ok: false, error: "Keep at least one stage, or deals have nowhere to go." };
    if (stage._count.deals > 0) {
      return { ok: false, error: "Move the deals in this stage before deleting it." };
    }
    await prisma.pipelineStage.delete({ where: { id } });
    revalidatePath("/settings");
    revalidatePath("/deals");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Reorder by swapping positions with the neighbour. */
export async function moveStage(id: string, direction: "up" | "down"): Promise<ActionResult> {
  try {
    await requireCan("pipeline:manage");
    const stages = await prisma.pipelineStage.findMany({
      orderBy: { position: "asc" },
      select: { id: true, position: true },
    });
    const index = stages.findIndex((stage) => stage.id === id);
    if (index === -1) return { ok: false, error: "That stage is already gone." };
    const swapWith = direction === "up" ? index - 1 : index + 1;
    if (swapWith < 0 || swapWith >= stages.length) return { ok: true };

    const a = stages[index];
    const b = stages[swapWith];
    // positions are unique, so park one on a free number while they swap
    await prisma.pipelineStage.update({ where: { id: a.id }, data: { position: -1 } });
    await prisma.pipelineStage.update({ where: { id: b.id }, data: { position: a.position } });
    await prisma.pipelineStage.update({ where: { id: a.id }, data: { position: b.position } });

    revalidatePath("/settings");
    revalidatePath("/deals");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

/** Wipe the seeded records and lay them down again, exactly as a fresh install. */
export async function resetDemoData(): Promise<ActionResult> {
  try {
    // The one action the demo account may take. Every other write stays
    // refused for it, but a visitor who has clicked through the workspace
    // needs a way to put the seeded set back, and an admin needs it on their
    // own account, so this checks the role and skips the read-only guard.
    const viewer = await requireUser();
    if (viewer.role !== "ADMIN") throw new PermissionError("Only an admin can reset the demo data.");
    // This empties every company, contact, deal, task, activity and email in the
    // database, so it runs only where the database is the demo workspace, and
    // only while the deployment has not turned the control off. Both checks
    // throw a readable message instead of quietly doing nothing.
    await assertDemoWorkspace();
    // The wipe and the seed are one transaction. Seeding the demo takes a while
    // over a remote database, and a request that is abandoned halfway must not
    // leave the workspace half empty: it either lands whole or not at all.
    await prisma.$transaction(
      async (tx) => {
        await tx.activity.deleteMany({});
        await tx.task.deleteMany({});
        await tx.email.deleteMany({});
        await tx.deal.deleteMany({});
        await tx.contact.deleteMany({});
        await tx.company.deleteMany({});
        await tx.pipelineStage.deleteMany({});
        await seedDatabase(tx);
      },
      { timeout: 180_000, maxWait: 15_000 },
    );
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
