import { z } from "zod";

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "reminderTime must use HH:mm format")
  .optional();

const tagsSchema = z.array(z.string().trim().min(1).max(40)).max(10).optional();

export const createHabitSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().max(500).optional(),
    frequency: z.enum(["daily", "weekly"]),
    tags: tagsSchema,
    reminderTime: timeSchema
  })
});

export const updateHabitSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(1).max(120).optional(),
      description: z.string().trim().max(500).nullable().optional(),
      frequency: z.enum(["daily", "weekly"]).optional(),
      tags: tagsSchema,
      reminderTime: timeSchema.nullable().optional()
    })
    .refine((data) => Object.keys(data).length > 0, "At least one field is required")
});

export const habitIdSchema = z.object({
  params: z.object({
    id: z.string().min(1)
  })
});

export const listHabitsSchema = z.object({
  query: z.object({
    tag: z.string().trim().min(1).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10)
  })
});

export type CreateHabitInput = z.infer<typeof createHabitSchema>["body"];
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>["body"];
export type ListHabitQuery = z.infer<typeof listHabitsSchema>["query"];
