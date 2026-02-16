import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const form = await req.formData();
  const id = String(form.get("id") || "");
  if (id) {
    await prisma.vehicle.delete({ where: { id } }).catch(() => {});
  }
  return NextResponse.redirect(new URL("/app/vehicles", req.url));
}
