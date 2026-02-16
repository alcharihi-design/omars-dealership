import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { toCentsFromInput } from "@/lib/money";

export async function POST(req: Request) {
  const form = await req.formData();
  const id = String(form.get("id") || "");

  const deal = await prisma.deal.findUnique({
    where: { id },
    include: { vehicle: { include: { expenses: true } } },
  });

  if (!deal) return NextResponse.redirect(new URL("/app/deals", req.url));

  // Allow updating numbers from the same form submit
  const salePrice = String(form.get("salePrice") || "");
  const taxes = String(form.get("taxes") || "");
  const fees = String(form.get("fees") || "");

  const sale = salePrice ? toCentsFromInput(salePrice) : (deal.salePrice || 0);
  const purchase = deal.vehicle?.purchasePrice || 0;
  const expenseTotal = deal.vehicle?.expenses.reduce((a,e)=>a+e.amount,0) || 0;
  const tax = taxes ? toCentsFromInput(taxes) : (deal.taxes || 0);
  const fee = fees ? toCentsFromInput(fees) : (deal.fees || 0);

  const profit = sale - purchase - expenseTotal - tax - fee;

  const updated = await prisma.deal.update({
    where: { id },
    data: {
      status: "COMPLETED",
      salePrice: sale,
      taxes: tax,
      fees: fee,
      profit,
      soldDate: deal.soldDate || new Date(),
    },
  });

  if (updated.vehicleId) {
    await prisma.vehicle.update({ where: { id: updated.vehicleId }, data: { status: "SOLD" } }).catch(()=>{});
  }

  return NextResponse.redirect(new URL(`/app/deals/${id}`, req.url));
}
