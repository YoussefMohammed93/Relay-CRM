"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { PermissionError, requireCan } from "@/lib/auth/guard";
import { contactInput } from "@/lib/schemas/contact";
import { fieldErrors, type ActionResult } from "@/lib/schemas/common";

function failure(error: unknown): ActionResult {
  if (error instanceof PermissionError) return { ok: false, error: error.message };
  const code = (error as { code?: string }).code;
  if (code === "P2002") {
    return {
      ok: false,
      error: "That email is already on another contact.",
      fieldErrors: { email: "Already used by another contact" },
    };
  }
  console.error("[contact action]", error);
  return { ok: false, error: "Something went wrong. Try again." };
}

function revalidateContact(id?: string, companyId?: string | null) {
  revalidatePath("/contacts");
  if (id) revalidatePath(`/contacts/${id}`);
  if (companyId) revalidatePath(`/companies/${companyId}`);
}

export async function createContact(raw: unknown): Promise<ActionResult> {
  const parsed = contactInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  try {
    const user = await requireCan("contact:create");
    const contact = await prisma.contact.create({
      data: {
        ...parsed.data,
        companyId: parsed.data.companyId ?? null,
        ownerId: parsed.data.ownerId ?? user.id,
      },
      select: { id: true, companyId: true },
    });
    revalidateContact(contact.id, contact.companyId);
    return { ok: true, id: contact.id };
  } catch (error) {
    return failure(error);
  }
}

export async function updateContact(id: string, raw: unknown): Promise<ActionResult> {
  const parsed = contactInput.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
  }

  try {
    const existing = await prisma.contact.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true, archivedAt: true },
    });
    if (!existing || existing.archivedAt) {
      return { ok: false, error: "That contact no longer exists." };
    }
    await requireCan("contact:update", { ownerId: existing.ownerId });
    await prisma.contact.update({
      where: { id },
      data: { ...parsed.data, companyId: parsed.data.companyId ?? null },
    });
    revalidateContact(id, parsed.data.companyId ?? existing.companyId);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}

export async function archiveContact(id: string): Promise<ActionResult> {
  try {
    const existing = await prisma.contact.findUnique({
      where: { id },
      select: { ownerId: true, companyId: true },
    });
    if (!existing) return { ok: false, error: "That contact no longer exists." };
    await requireCan("contact:archive", { ownerId: existing.ownerId });
    await prisma.contact.update({ where: { id }, data: { archivedAt: new Date() } });
    revalidateContact(id, existing.companyId);
    return { ok: true, id };
  } catch (error) {
    return failure(error);
  }
}
