"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { PermissionError, requireCan } from "@/lib/auth/guard";
import { fieldErrors, type ActionResult } from "@/lib/schemas/common";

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

const taskSchema = z.object({
  title: z.string().trim().min(2, "Give the task a title.").max(140, "That title is too long."),
  dueAt: z.string().optional().default(""),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  ownerId: z.string().min(1, "Pick an owner."),
  dealId: z.string().optional().default(""),
});

/** A calendar date, at noon so no timezone can move it a day. */
function toDue(value: string): Date | null {
  if (!value) return null;
  const date = new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function resolveLink(dealId: string) {
  if (!dealId) return { dealId: null, contactId: null };
  const deal = await prisma.deal.findUnique({
    where: { id: dealId },
    select: { id: true, contactId: true },
  });
  if (!deal) return null;
  return { dealId: deal.id, contactId: deal.contactId };
}

function revalidateTask(dealId?: string | null) {
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  if (dealId) revalidatePath(`/deals/${dealId}`);
}

/** The dialog on the Tasks page: a task with an owner, a date and a record. */
export async function createTask(raw: unknown): Promise<ActionResult> {
  const parsed = taskSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  try {
    await requireCan("task:create");
    const owner = await prisma.user.findUnique({ where: { id: parsed.data.ownerId }, select: { id: true } });
    if (!owner) return { ok: false, error: "That person is no longer on the team." };
    const link = await resolveLink(parsed.data.dealId);
    if (!link) return { ok: false, error: "That deal no longer exists." };

    const task = await prisma.task.create({
      data: {
        title: parsed.data.title,
        dueAt: toDue(parsed.data.dueAt),
        priority: parsed.data.priority,
        ownerId: parsed.data.ownerId,
        dealId: link.dealId,
        contactId: link.contactId,
      },
      select: { id: true },
    });
    revalidateTask(link.dealId);
    return { ok: true, id: task.id };
  } catch (error) {
    return failure(error);
  }
}

export async function updateTask(id: string, raw: unknown): Promise<ActionResult> {
  const parsed = taskSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }
  try {
    await requireCan("task:create");
    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true, dealId: true } });
    if (!existing) return { ok: false, error: "That task no longer exists." };
    const owner = await prisma.user.findUnique({ where: { id: parsed.data.ownerId }, select: { id: true } });
    if (!owner) return { ok: false, error: "That person is no longer on the team." };
    const link = await resolveLink(parsed.data.dealId);
    if (!link) return { ok: false, error: "That deal no longer exists." };

    await prisma.task.update({
      where: { id },
      data: {
        title: parsed.data.title,
        dueAt: toDue(parsed.data.dueAt),
        priority: parsed.data.priority,
        ownerId: parsed.data.ownerId,
        dealId: link.dealId,
        contactId: link.contactId,
      },
    });
    revalidateTask(link.dealId ?? existing.dealId);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}
