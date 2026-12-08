import { z } from "zod";

/** A task created straight from a message, attached to whatever the message is attached to. */
export const taskInput = z.object({
  emailId: z.string().trim().min(1),
  title: z
    .string()
    .trim()
    .min(1, "Give the task a name")
    .max(140, "Keep the task under 140 characters"),
  dueAt: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? new Date(value) : undefined))
    .refine((date) => date === undefined || !Number.isNaN(date.getTime()), {
      message: "Pick a real date",
    }),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
});

export type TaskInput = z.input<typeof taskInput>;
