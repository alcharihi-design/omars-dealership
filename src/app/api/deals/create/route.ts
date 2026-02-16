import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dealSchema } from "@/lib/validators";
import { toCentsFromInput } from "@/lib/money";

export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = dealSchema.safeParse({
    vehicleId: String(form.get("vehicleId") || ""),
    customerId: String(form.get("customerId") || ""),
    status: String(form.get("status") || "DRAFT"),
    salePrice: String(form.get("salePrice") || ""),
    downPayment: String(form.get("downPayment") || ""),
    taxes: String(form.get("taxes") || ""),
    fees: String(form.get("fees") || ""),
    notes: String(form.get("notes") || ""),
    soldDate: String(form.get("soldDate") || ""),
  });

  if (!parsed.success) return NextResponse.redirect(new URL("/app/deals/new?e=1", req.url));

  const deal = await prisma.deal.create({
    data: {
      status: parsed.data.status,
      vehicleId: parsed.data.vehicleId,
      customerId: parsed.data.customerId,
      salePrice: parsed.data.salePrice ? toCentsFromInput(parsed.data.salePrice) : null,
      downPayment: parsed.data.downPayment ? toCentsFromInput(parsed.data.downPayment) : null,
      taxes: parsed.data.taxes ? toCentsFromInput(parsed.data.taxes) : null,
      fees: parsed.data.fees ? toCentsFromInput(parsed.data.fees) : null,
      notes: parsed.data.notes,
      soldDate: parsed.data.soldDate ? new Date(parsed.data.soldDate) : null,
    },
  });

  // If completed, mark vehicle SOLD
  if (deal.status === "COMPLETED" && deal.vehicleId) {
    await prisma.vehicle.update({ where: { id: deal.vehicleId }, data: { status: "SOLD" } }).catch(()=>{});
  }

  return NextResponse.redirect(new URL(`/app/deals/${deal.id}`, req.url));
}
