import { z } from "zod";

export const existingAssetTicketSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be at most 100 characters"),
  ticketType: z.string().trim().min(1, "Ticket type is required"),
  priority: z.string().trim().min(1, "Priority is required"),
  assignTo: z.string().trim().min(1, "Assigned To is required"),
  assetId: z.string().trim().min(1, "Asset ID is required"),
  description: z.string().trim().optional()
});

export const newAssetTicketSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be at most 100 characters"),
  category: z.string().trim().min(1, "Category is required"),
  subCategory: z.string().trim().min(1, "Sub-Category is required"),
  assignTo: z.string().trim().min(1, "Assigned To is required"),
  priority: z.string().trim().min(1, "Priority is required"),
  description: z.string().trim().optional()
});

export const commentSchema = z.object({
  text: z.string().trim().min(1, "Comment cannot be empty").max(1000, "Comment is too long"),
});