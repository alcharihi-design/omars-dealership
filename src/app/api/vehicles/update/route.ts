import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { vehicleSchema } from "@/lib/validators";
import { toCentsFromInput } from "@/lib/money";

export async function POST(req: Request) {
  const form = await req.formData();
  const id = String(form.get("id") || "");
  const parsed = vehicleSchema.safeParse({
    id,
    stockNumber: String(form.get("stockNumber") || ""),
    vin: String(form.get("vin") || ""),
    year: form.get("year"),
    make: String(form.get("make") || ""),
    model: String(form.get("model") || ""),
    trim: String(form.get("trim") || ""),
    mileage: form.get("mileage") ? Number(form.get("mileage")) : undefined,
    color: String(form.get("color") || ""),
    titleStatus: String(form.get("titleStatus") || ""),
    purchasePrice: String(form.get("purchasePrice") || "0"),
    status: String(form.get("status") || "AVAILABLE"),
    notes: String(form.get("notes") || ""),
  });

  if (!parsed.success) return NextResponse.redirect(new URL(`/app/vehicles/${id}?e=1`, req.url));

  await prisma.vehicle.update({
    where: { id },
    data: {
      ...parsed.data,
      purchasePrice: toCentsFromInput(parsed.data.purchasePrice),
    },
  });

  return NextResponse.redirect(new URL(`/app/vehicles/${id}`, req.url));
}
