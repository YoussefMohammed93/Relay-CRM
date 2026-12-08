import { z } from "zod";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined));

export const SOURCES = ["INBOUND", "REFERRAL", "OUTBOUND", "EVENT", "OTHER"] as const;

export const contactInput = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .max(60, "Keep the first name under 60 characters"),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .max(60, "Keep the last name under 60 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .max(180)
    .refine((v) => EMAIL.test(v), { message: "Enter a valid email like sara@helioslogistics.com" }),
  phone: text(40),
  title: text(80),
  companyId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  ownerId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
  source: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.enum(SOURCES).optional(),
  ),
});

export type ContactInput = z.input<typeof contactInput>;
