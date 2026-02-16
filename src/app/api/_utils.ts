import { NextResponse } from "next/server";

export function redirectTo(req: Request, path: string) {
  return NextResponse.redirect(new URL(path, req.url));
}
