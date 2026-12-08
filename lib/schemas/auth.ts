import { z } from "zod";

export const loginInput = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address")
    .email("That does not look like an email address"),
  password: z.string().min(1, "Enter your password"),
});

export type LoginInput = z.infer<typeof loginInput>;
