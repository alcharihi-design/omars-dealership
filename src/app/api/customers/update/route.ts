import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { customerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const form = await req.formData();
  const id = String(form.get("id") || "");
  const parsed = customerSchema.safeParse({
    id,
    fullName: String(form.get("fullName") || ""),
    phone: String(form.get("phone") || ""),
    email: String(form.get("email") || ""),
    address: String(form.get("address") || ""),
    notes: String(form.get("notes") || ""),
  });
  if (!parsed.success) return NextResponse.redirect(new URL(`/app/customers/${id}?e=1`, req.url));
  await prisma.customer.update({ where: { id }, data: parsed.data });
  return NextResponse.redirect(new URL(`/app/customers/${id}`, req.url));
}
