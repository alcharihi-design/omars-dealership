import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const vehicleSchema = z.object({
  id: z.string().optional(),
  stockNumber: z.string().min(1).optional().or(z.literal("")).transform(v => v || undefined),
  vin: z.string().min(5).optional().or(z.literal("")).transform(v => v || undefined),
  year: z.coerce.number().int().min(1900).max(2100),
  make: z.string().min(1),
  model: z.string().min(1),
  trim: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  mileage: z.coerce.number().int().nonnegative().optional().or(z.nan()).transform(v => (Number.isFinite(v as any) ? v as any : undefined)),
  color: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  titleStatus: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  purchasePrice: z.string(),
  status: z.enum(["AVAILABLE","SOLD","HOLD","IN_TRANSIT","REPAIR"]).default("AVAILABLE"),
  notes: z.string().optional().or(z.literal("")).transform(v => v || undefined),
});

export const customerSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().min(1),
  phone: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  email: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  address: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  notes: z.string().optional().or(z.literal("")).transform(v => v || undefined),
});

export const expenseSchema = z.object({
  id: z.string().optional(),
  vehicleId: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  category: z.string().min(1),
  amount: z.string(),
  description: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  date: z.string().optional(),
});

export const dealSchema = z.object({
  id: z.string().optional(),
  vehicleId: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  customerId: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  status: z.enum(["DRAFT","COMPLETED","CANCELED"]).default("DRAFT"),
  salePrice: z.string().optional(),
  downPayment: z.string().optional(),
  taxes: z.string().optional(),
  fees: z.string().optional(),
  notes: z.string().optional().or(z.literal("")).transform(v => v || undefined),
  soldDate: z.string().optional(),
});
