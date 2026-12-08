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

function revalidateDeal(companyId?: string, contactId?: string) {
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
      select: { id: true, probability: true },
    });
    if (!stage) return { ok: false, error: "That stage no longer exists.", fieldErrors: { stageId: "Pick a stage" } };

    const deal = await prisma.deal.create({
      data: {
        title: parsed.data.title,
        companyId: parsed.data.companyId,
        contactId: parsed.data.contactId ?? null,
        stageId: stage.id,
        probability: stage.probability,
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
