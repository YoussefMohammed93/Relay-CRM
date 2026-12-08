import { z } from "zod";

/** Money arrives from a text input, so it is validated as a string and parsed once in the action. */
const amount = z
  .string()
  .trim()
  .min(1, "Amount is required")
  .refine((v) => {
    const n = Number(v.replace(/[,\s$]/g, ""));
    return Number.isFinite(n) && n > 0;
  }, "Enter an amount above zero")
  .refine((v) => Number(v.replace(/[,\s$]/g, "")) <= 99_999_999, "That amount is too large");

export const dealInput = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Deal name is required")
    .max(120, "Keep the name under 120 characters"),
  companyId: z.string().trim().min(1, "Pick a company"),
  contactId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  stageId: z.string().trim().min(1, "Pick a stage"),
  amount,
  closeDate: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => v === undefined || /^\d{4}-\d{2}-\d{2}$/.test(v), {
      message: "Pick a close date",
    }),
  ownerId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
});

export type DealInput = z.input<typeof dealInput>;

export function parseAmount(raw: string): number {
  return Math.round(Number(raw.replace(/[,\s$]/g, "")) * 100) / 100;
}
