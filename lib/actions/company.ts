"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { PermissionError, requireCan } from "@/lib/auth/guard";
import { companyInput } from "@/lib/schemas/company";
import { fieldErrors, type ActionResult } from "@/lib/schemas/common";

function failure(error: unknown): ActionResult {
  if (error instanceof PermissionError) return { ok: false, error: error.message };
  const code = (error as { code?: string }).code;
  if (code === "P2002") {
    return {
      ok: false,
      error: "That domain is already on another company.",
      fieldErrors: { domain: "Already used by another company" },
    };
  }
  console.error("[company action]", error);
  return { ok: false, error: "Something went wrong. Try again." };
}

function revalidateCompany(id?: string) {
  revalidatePath("/companies");
  if (id) revalidatePath(`/companies/${id}`);
}

export async function createCompany(raw: unknown): Promise<ActionResult> {
  const parsed = companyInput.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  try {
    const user = await requireCan("company:create");
    const company = await prisma.company.create({
      data: {
        ...parsed.data,
        ownerId: parsed.data.ownerId ?? user.id,
      },
      select: { id: true },
    });
    revalidateCompany(company.id);
    return { ok: true, id: company.id };
  } catch (error) {
    return failure(error);
  }
}

export async function updateCompany(id: string, raw: unknown): Promise<ActionResult> {
  const parsed = companyInput.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Check the highlighted fields.",
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  try {
    const existing = await prisma.company.findUnique({
      where: { id },
      select: { ownerId: true, archivedAt: true },
    });
    if (!existing || existing.archivedAt) {
      return { ok: false, error: "That company no longer exists." };
    }
    await requireCan("company:update", { ownerId: existing.ownerId });
    await prisma.company.update({ where: { id }, data: parsed.data });
    revalidateCompany(id);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}

export async function archiveCompany(id: string): Promise<ActionResult> {
  try {
    const existing = await prisma.company.findUnique({
      where: { id },
      select: { ownerId: true },
    });
    if (!existing) return { ok: false, error: "That company no longer exists." };
    await requireCan("company:archive", { ownerId: existing.ownerId });
    await prisma.company.update({ where: { id }, data: { archivedAt: new Date() } });
    revalidateCompany(id);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}
