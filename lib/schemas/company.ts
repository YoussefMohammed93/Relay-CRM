import { z } from "zod";

const DOMAIN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/;

/** "https://www.HeliosLogistics.com/about" -> "helioslogistics.com" */
export function normaliseDomain(raw: string): string | undefined {
  const value = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#].*$/, "");
  return value || undefined;
}

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .optional()
    .transform((v) => (v ? v : undefined));

export const companyInput = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Company name is required")
    .max(120, "Keep the name under 120 characters"),
  domain: z
    .string()
    .trim()
    .max(180)
    .optional()
    .transform((v) => (v ? normaliseDomain(v) : undefined))
    .refine((v) => v === undefined || DOMAIN.test(v), {
      message: "Enter a domain like helioslogistics.com",
    }),
  industry: text(60),
  size: z.preprocess(
    (v) => (v === "" || v === null ? undefined : v),
    z.enum(["SOLO", "SMALL", "MID", "LARGE"]).optional(),
  ),
  location: text(80),
  ownerId: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? v : undefined)),
});

export type CompanyInput = z.input<typeof companyInput>;
