"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { PermissionError, requireCan } from "@/lib/auth/guard";
import { dealInput, parseAmount } from "@/lib/schemas/deal";
import { fieldErrors, type ActionResult } from "@/lib/schemas/common";

function failure(error: unknown): ActionResult {
  if (error instanceof PermissionError) return { ok: false, error: error.message };
  console.error("[deal action]", error);
  return { ok: false, error: "Something went wrong. Try again." };
}

function revalidateDeal(companyId?: string | null, contactId?: string | null) {
  revalidatePath("/deals");
  if (companyId) revalidatePath(`/companies/${companyId}`);
  if (contactId) revalidatePath(`/contacts/${contactId}`);
}

export async function createDeal(raw: unknown): Promise<ActionResult> {
  const parsed = dealInput.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  try {
    const user = await requireCan("deal:create");
    const stage = await prisma.pipelineStage.findUnique({
      where: { id: parsed.data.stageId },
      select: { id: true, probability: true, isClosed: true, isWon: true },
    });
    if (!stage) return { ok: false, error: "That stage no longer exists.", fieldErrors: { stageId: "Pick a stage" } };

    const deal = await prisma.deal.create({
      data: {
        title: parsed.data.title,
        companyId: parsed.data.companyId,
        contactId: parsed.data.contactId ?? null,
        stageId: stage.id,
        probability: stage.probability,
        status: statusForStage(stage),
        amount: parseAmount(parsed.data.amount),
        closeDate: parsed.data.closeDate ? new Date(`${parsed.data.closeDate}T00:00:00.000Z`) : null,
        ownerId: parsed.data.ownerId ?? user.id,
        lastActivityAt: new Date(),
      },
      select: { id: true },
    });

    revalidateDeal(parsed.data.companyId, parsed.data.contactId);
    return { ok: true, id: deal.id };
  } catch (error) {
    return failure(error);
  }
}

/** The status a deal takes from the stage it lands in. */
function statusForStage(stage: { isWon: boolean; isClosed: boolean }): "OPEN" | "WON" | "LOST" {
  if (stage.isWon) return "WON";
  if (stage.isClosed) return "LOST";
  return "OPEN";
}

export async function updateDeal(id: string, raw: unknown): Promise<ActionResult> {
  const parsed = dealInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  try {
    const existing = await prisma.deal.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true, contactId: true, stageId: true },
    });
    if (!existing) return { ok: false, error: "That deal no longer exists." };
    await requireCan("deal:update", { ownerId: existing.ownerId });

    const stage = await prisma.pipelineStage.findUnique({
      where: { id: parsed.data.stageId },
      select: { id: true, name: true, probability: true, isClosed: true, isWon: true },
    });
    if (!stage) {
      return { ok: false, error: "That stage no longer exists.", fieldErrors: { stageId: "Pick a stage" } };
    }

    await prisma.deal.update({
      where: { id },
      data: {
        title: parsed.data.title,
        companyId: parsed.data.companyId,
        contactId: parsed.data.contactId ?? null,
        stageId: stage.id,
        probability: stage.probability,
        status: statusForStage(stage),
        amount: parseAmount(parsed.data.amount),
        closeDate: parsed.data.closeDate ? new Date(`${parsed.data.closeDate}T00:00:00.000Z`) : null,
        ownerId: parsed.data.ownerId ?? existing.ownerId,
        lastActivityAt: new Date(),
      },
    });

    if (stage.id !== existing.stageId) {
      await prisma.activity.create({
        data: {
          type: "STAGE_CHANGE",
          dealId: id,
          companyId: parsed.data.companyId,
          contactId: parsed.data.contactId ?? null,
          subject: `Moved to ${stage.name}`,
          occurredAt: new Date(),
        },
      });
    }

    revalidateDeal(parsed.data.companyId, parsed.data.contactId);
    revalidatePath(`/deals/${id}`);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}

/** The board's drag: one column to another, with the stage change kept on the record. */
export async function moveDealStage(id: string, stageId: string): Promise<ActionResult> {
  try {
    const existing = await prisma.deal.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true, contactId: true, stageId: true },
    });
    if (!existing) return { ok: false, error: "That deal no longer exists." };
    if (existing.stageId === stageId) return { ok: true, id };
    await requireCan("deal:update", { ownerId: existing.ownerId });

    const stage = await prisma.pipelineStage.findUnique({
      where: { id: stageId },
      select: { id: true, name: true, probability: true, isClosed: true, isWon: true },
    });
    if (!stage) return { ok: false, error: "That stage no longer exists." };

    await prisma.deal.update({
      where: { id },
      data: {
        stageId: stage.id,
        probability: stage.probability,
        status: statusForStage(stage),
        lastActivityAt: new Date(),
      },
    });

    await prisma.activity.create({
      data: {
        type: "STAGE_CHANGE",
        dealId: id,
        companyId: existing.companyId,
        contactId: existing.contactId,
        subject: `Moved to ${stage.name}`,
        occurredAt: new Date(),
      },
    });

    revalidateDeal(existing.companyId, existing.contactId);
    revalidatePath(`/deals/${id}`);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteDeal(id: string): Promise<ActionResult> {
  try {
    const existing = await prisma.deal.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true, contactId: true },
    });
    if (!existing) return { ok: false, error: "That deal no longer exists." };
    await requireCan("deal:delete", { ownerId: existing.ownerId });
    await prisma.deal.delete({ where: { id } });
    revalidateDeal(existing.companyId, existing.contactId);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}
