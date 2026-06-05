import { z } from "zod";
const ipv4Regex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
const macRegex = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;

export const networkSchema = z.object({
  ip_address: z
    .string()
    .trim()
    .min(1, "IP Address is required")
    .regex(ipv4Regex, "Invalid IP Address format"),
  mac_address: z
    .string()
    .trim()
    .min(1, "MAC Address is required")
    .regex(macRegex, "Invalid MAC Address "),
  host_name: z
    .string()
    .trim()
    .min(1, "Host Name is required")
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Host Name can only contain letters, numbers, hyphens, and underscores",
    ),
  subnet_mask: z
    .string()
    .trim()
    .min(1, "Subnet Mask is required")
    .regex(ipv4Regex, "Invalid Subnet Mask format "),
  gateway: z
    .string()
    .trim()
    .min(1, "Gateway is required")
    .regex(ipv4Regex, "Invalid Gateway format"),
  dns: z
    .string()
    .trim()
    .min(1, "DNS is required")
    .regex(ipv4Regex, "Invalid DNS format"),
});

export const inventoryFormSchema = z.object({
  itemName: z
    .string()
    .trim()
    .min(1, "Item Name is required")
    .max(100, "Item Name must be at most 20 characters"),
  status: z.string().trim().min(1, "Status is required"),
  categoryId: z.string().trim().min(1, "Category is required"),
  subCategoryId: z.string().trim().min(1, "Sub-Category is required"),
  brand: z
    .string()
    .trim()
    .min(1, "Brand is required")
    .max(50, "Brand must be at most 20 characters"),
  model: z
    .string()
    .trim()
    .min(1, "name is required field")
    .max(15, "Model must be at most 15 characters"),
  serialNo: z
    .string()
    .trim()
    .min(1, "Serial No. is required")
    .max(50, "Serial No. must be at most 20 characters"),
  condition: z.string().trim().min(1, "Condition is required"),
  vendor: z
    .string()
    .trim()
    .min(1, "Vendor is required")
    .max(100, "Vendor must be at most 50 characters"),
  purchaseCost: z
    .string()
    .trim()
    .min(1, "Purchase Cost is required")
    .refine(
      (val) => !isNaN(Number(val)) && Number(val) > 0,
      "Purchase Cost must be a valid positive number",
    ),
  purchaseDate: z.string().trim().min(1, "Purchase Date is required"),
  invoiceNo: z
    .string()
    .trim()
    .min(1, "Invoice Number is required")
    .max(50, "Invoice Number must be at most 20 characters"),
  warrantyExpiry: z.string().trim().min(1, "Warranty Expiry is required"),
  amcExpiry: z.string().trim().min(1, "AMC Expiry is required"),
  notes: z
    .string()
    .trim()
    .max(500, "Notes must be at most 500 characters")
    .optional(),
  assignTo: z.string().trim().optional(),
  assignedDate: z.string().trim().optional(),
  location: z
    .string()
    .trim()
    .max(100, "Location must be at most 50 characters")
    .optional(),
  table: z
    .string()
    .trim()
    .max(50, "Table must be at most 50 characters")
    .optional(),
});

export const inventoryFormEditSchema = inventoryFormSchema.extend({
  categoryId: z.string().trim().optional().or(z.literal("")),
  subCategoryId: z.string().trim().optional().or(z.literal("")),
});

export const assignAssetSchema = z.object({
  assignedTo: z.string().min(1, "Please select an employee to assign"),
  assignedDate: z.string().trim().min(1, "Assigned Date is required"),
  location: z
    .string()
    .trim()
    .min(1, "Location is required")
    .max(100, "Location must be at most 50 characters"),
  tableNo: z
    .string()
    .trim()
    .min(1, "Table no is required")
    .max(50, "Table no must be at most 50 characters"),
});
