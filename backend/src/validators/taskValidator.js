const { z } = require("zod");

const taskSchema = z.object({
    title: z.string()
        .trim()
        .min(1, "Title is required")
        .max(100, "Title is too long"),

    description: z.string()
        .max(1000, "Description is too long")
        .optional(),

    priority: z.enum(["low", "medium", "high"])
        .optional(),

    status: z.enum([
        "pending",
        "in-progress",
        "completed"
    ]).optional(),

    dueDate: z.iso.datetime()
        .optional()
        .nullable()
}).strict();
dueDate: z.coerce.date().nullable().optional()
const updateTaskSchema = taskSchema.partial()
    .refine(
        data => Object.keys(data).length > 0,
        "At least one field is required"
    );

module.exports = {
    taskSchema,
    updateTaskSchema
};