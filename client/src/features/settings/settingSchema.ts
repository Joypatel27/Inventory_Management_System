import { z } from "zod";

export const categorySchema = z.object({
  category_id: z.string(),
  name: z.string(),
});

export const categoriesSchema = z.array(categorySchema);

export const subcategorySchema = z.object({
  sub_category_id: z.string(),
  name: z.string(),
  category_id: z.string(),
});

export const subcategoriesSchema = z.array(subcategorySchema);

export const activitySchema = z.object({
  id: z.number(),
  date_time: z.string().nullable().optional().transform((val) => val ?? ""),
  user_name: z.string().nullable().optional().transform((val) => val ?? "Unknown"),
  action_type: z.string().nullable().optional().transform((val) => val ?? ""),
  entity_type: z.string().nullable().optional().transform((val) => val ?? ""),
  entity_id: z.union([z.string(), z.number()]).nullable().optional().transform((val) => val !== null && val !== undefined ? String(val) : ""),
  details: z.string().nullable().optional().transform((val) => val ?? ""),
});

export const recentActivitiesResponseSchema = z.object({
  activities: z.array(activitySchema),
  total: z.number(),
});

export const deletedItemSchema = z.object({
  entity_type: z.string().nullable().optional().transform((val) => val ?? ""),
  entity_id: z.union([z.string(), z.number()]).nullable().optional().transform((val) => val !== null && val !== undefined ? String(val) : ""),
  name: z.string().nullable().optional().transform((val) => val ?? ""),
  deleted_by: z.string().nullable().optional().transform((val) => val ?? ""),
  deleted_at: z.string().nullable().optional().transform((val) => val ?? ""),
});

export const recentlyDeletedResponseSchema = z.object({
  items: z.array(deletedItemSchema),
  total: z.number(),
});

export const categoryNameSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(50, "Name must be at most 50 characters."),
});
