import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expenseSchema } from "@/lib/validators";
import { toCentsFromInput } from "@/lib/money";

export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = expenseSchema.safeParse({
    vehicleId: String(form.get("vehicleId") || ""),
    category: String(form.get("category") || ""),
    amount: String(form.get("amount") || "0"),
    description: String(form.get("description") || ""),
    date: String(form.get("date") || ""),
  });

  if (!parsed.success) return NextResponse.redirect(new URL("/app/expenses/new?e=1", req.url));

  await prisma.expense.create({
    data: {
      vehicleId: parsed.data.vehicleId,
      category: parsed.data.category,
      amount: toCentsFromInput(parsed.data.amount),
      description: parsed.data.description,
      date: parsed.data.date ? new Date(parsed.data.date) : new Date(),
    },
  });

  return NextResponse.redirect(new URL("/app/expenses", req.url));
}
