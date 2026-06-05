import { z } from "zod";

export const userFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  role: z.string().min(1, "Role is required"),
  dept: z.string().min(1, "Department is required"),
  status: z.string().min(1, "Status is required"),
});

export const userFormEditSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  role: z.string().min(1, "Role is required"),
  dept: z.string().min(1, "Department is required"),
  status: z.string().min(1, "Status is required"),
});
