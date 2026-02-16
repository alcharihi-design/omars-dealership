import { NextResponse } from "next/server";
import { signIn } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = loginSchema.safeParse({
    email: String(form.get("email") || ""),
    password: String(form.get("password") || ""),
  });

  if (!parsed.success) return NextResponse.redirect(new URL("/login?e=1", req.url));

  const res = await signIn(parsed.data.email, parsed.data.password);
  if (!res.ok) return NextResponse.redirect(new URL("/login?e=1", req.url));

  return NextResponse.redirect(new URL("/app", req.url));
}
