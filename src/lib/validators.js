import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Please enter a valid email"),
});

export const createGroupSchema = z.object({
  name: z
    .string()
    .min(2, "Group name must be at least 2 characters")
    .max(50, "Group name must be under 50 characters"),
});

export const joinGroupSchema = z.object({
  inviteCode: z
    .string()
    .min(1, "Invite code is required"),
});

export const createExpenseSchema = z.object({
  description: z
    .string()
    .min(1, "Description is required")
    .max(100, "Description must be under 100 characters"),
  amount: z
    .number()
    .positive("Amount must be positive")
    .max(99999, "Amount too large"),
  category: z.string().min(1, "Category is required"),
  splitType: z.enum(["equal", "custom"]),
  sharedWith: z
    .array(
      z.union([
        z.string().uuid("Invalid user ID"),
        z.literal("all"),
      ])
    )
    .optional()
    .nullable(),
});
export const createShoppingItemSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be under 100 characters"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(255, "Description must be under 255 characters"),
  quantity: z
    .number()
    .positive("Quantity must be positive")
    .default(1),
  category: z.string().min(1, "Category is required"),
  is_bought: z.boolean().default(false),
  bought_by: z
    .string().uuid()
    .optional()
    .nullable(),
  sharedWith: z.array((z.union([
    z.string().uuid("Invalid user ID"),
    z.literal("all")
  ]))).optional() .nullable(),
});

export const createChoreSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be under 100 characters"),
  description: z
    .string()
    .max(500, "Description must be under 500 characters")
    .optional(),
  assignedTo: z.string().uuid("Invalid user").optional(),
  dueDate: z.string().optional(),
});
export const createCalendarEventSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be under 100 characters"),
  description: z
    .string()
    .max(300, "Description must be under 300 characters")
    .optional()
    .nullable(),
  start_date: z
    .date({
      required_error: "Start date is required",
      invalid_type_error: "Invalid date",
    }),
  end_date: z
    .date({
      required_error: "End date is required",
      invalid_type_error: "Invalid date",
    }),
  start_time: z.string().optional().nullable(),
  end_time: z.string().optional() .nullable(),
  recurrence: z.enum(["Daily", "Weekly", "Biweekly", "Monthly", "Yearly"]).optional() .nullable(),
  sharedWith: z.array((z.union([
    z.string().uuid("Invalid user ID"),
    z.literal("all")
  ]))).optional() .nullable(),
  tag_id: z.string().uuid("Invalid tag ID")
});
export const createTagSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(50, "Name must be under 50 characters"),
  colour: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Colour must be a valid hex code")
});

export const updateProfileSchema = z.object({
  fullName: z
    .string()
    .min(1, "Name is required")
    .max(100, "Name must be under 100 characters"),
});
