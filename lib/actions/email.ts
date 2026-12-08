"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { PermissionError, requireCan } from "@/lib/auth/guard";
import { taskInput } from "@/lib/schemas/task";
import { fieldErrors, type ActionResult } from "@/lib/schemas/common";

function failure(error: unknown): ActionResult {
  if (error instanceof PermissionError) return { ok: false, error: error.message };
  console.error("[email action]", error);
  return { ok: false, error: "Something went wrong. Try again." };
}

function revalidateInbox(id?: string) {
  revalidatePath("/inbox");
  if (id) revalidatePath(`/inbox/${id}`);
  // the sidebar badge lives in the layout
  revalidatePath("/", "layout");
}

/** Mark a message handled, or put it back in the open pile. */
export async function setMessageHandled(id: string, handled: boolean): Promise<ActionResult> {
  try {
    await requireCan("email:handle");
    const existing = await prisma.email.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return { ok: false, error: "That message no longer exists." };

    await prisma.email.update({
      where: { id },
      data: { handledAt: handled ? new Date() : null, status: handled ? "READ" : "DELIVERED", readAt: handled ? new Date() : undefined },
    });
    revalidateInbox(id);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}

/** Hand a message to someone, or clear the assignee with null. */
export async function assignMessage(id: string, assigneeId: string | null): Promise<ActionResult> {
  try {
    await requireCan("email:assign");
    const existing = await prisma.email.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return { ok: false, error: "That message no longer exists." };

    if (assigneeId) {
      const user = await prisma.user.findUnique({ where: { id: assigneeId }, select: { id: true } });
      if (!user) return { ok: false, error: "That person is no longer on the team." };
    }

    await prisma.email.update({ where: { id }, data: { assigneeId } });
    revalidateInbox(id);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}

/** Turn a message into a task on the record it belongs to. */
export async function createTaskFromMessage(raw: unknown): Promise<ActionResult> {
  const parsed = taskInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  try {
    const user = await requireCan("task:create");
    const email = await prisma.email.findUnique({
      where: { id: parsed.data.emailId },
      select: { id: true, dealId: true, contactId: true },
    });
    if (!email) return { ok: false, error: "That message no longer exists." };

    const task = await prisma.task.create({
      data: {
        title: parsed.data.title,
        dueAt: parsed.data.dueAt ?? null,
        priority: parsed.data.priority ?? "MEDIUM",
        ownerId: user.id,
        dealId: email.dealId,
        contactId: email.contactId,
      },
      select: { id: true },
    });
    revalidateInbox(email.id);
    return { ok: true, id: task.id };
  } catch (error) {
    return failure(error);
  }
}
