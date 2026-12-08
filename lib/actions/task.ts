"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { PermissionError, requireCan } from "@/lib/auth/guard";
import type { ActionResult } from "@/lib/schemas/common";

function failure(error: unknown): ActionResult {
  if (error instanceof PermissionError) return { ok: false, error: error.message };
  console.error("[task action]", error);
  return { ok: false, error: "Something went wrong. Try again." };
}

/** Close a task, or put it back on the pile. */
export async function setTaskDone(id: string, done: boolean): Promise<ActionResult> {
  try {
    await requireCan("task:done");
    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true, dealId: true } });
    if (!existing) return { ok: false, error: "That task no longer exists." };

    await prisma.task.update({ where: { id }, data: { doneAt: done ? new Date() : null } });

    revalidatePath("/tasks");
    revalidatePath("/dashboard");
    if (existing.dealId) revalidatePath(`/deals/${existing.dealId}`);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}
