import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dealSchema } from "@/lib/validators";
import { toCentsFromInput } from "@/lib/money";

export async function POST(req: Request) {
  const form = await req.formData();
  const id = String(form.get("id") || "");
  const parsed = dealSchema.safeParse({
    id,
    status: String(form.get("status") || "DRAFT"),
    salePrice: String(form.get("salePrice") || ""),
    downPayment: String(form.get("downPayment") || ""),
    taxes: String(form.get("taxes") || ""),
    fees: String(form.get("fees") || ""),
    notes: String(form.get("notes") || ""),
    soldDate: String(form.get("soldDate") || ""),
  });

  if (!parsed.success) return NextResponse.redirect(new URL(`/app/deals/${id}?e=1`, req.url));

  const updated = await prisma.deal.update({
    where: { id },
    data: {
      status: parsed.data.status,
      salePrice: parsed.data.salePrice ? toCentsFromInput(parsed.data.salePrice) : null,
      downPayment: parsed.data.downPayment ? toCentsFromInput(parsed.data.downPayment) : null,
      taxes: parsed.data.taxes ? toCentsFromInput(parsed.data.taxes) : null,
      fees: parsed.data.fees ? toCentsFromInput(parsed.data.fees) : null,
      notes: parsed.data.notes,
      soldDate: parsed.data.soldDate ? new Date(parsed.data.soldDate) : null,
    },
    include: { vehicle: true },
  });

  if (updated.vehicleId) {
    await prisma.vehicle.update({
      where: { id: updated.vehicleId },
      data: { status: updated.status === "COMPLETED" ? "SOLD" : "AVAILABLE" },
    }).catch(()=>{});
  }

  return NextResponse.redirect(new URL(`/app/deals/${id}`, req.url));
}
