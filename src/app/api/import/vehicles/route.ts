import { NextResponse } from "next/server";
import Papa from "papaparse";
import { prisma } from "@/lib/prisma";
import { toCentsFromInput } from "@/lib/money";
import { mapRowToVehicle, type AuctionSource } from "@/lib/importMap";

export async function POST(req: Request) {
  const form = await req.formData();
  const source = String(form.get("source") || "OTHER") as AuctionSource;
  const file = form.get("file") as File | null;

  if (!file) return NextResponse.redirect(new URL("/app/import?e=1", req.url));

  const text = await file.text();

  const parsed = Papa.parse<Record<string, any>>(text, {
    header: true,
    skipEmptyLines: true,
  });

  const rows = Array.isArray(parsed.data) ? parsed.data : [];
  let imported = 0;
  let skipped = 0;

  for (const row of rows) {
    const mapped = mapRowToVehicle(row, source);
    if (!mapped.ok) {
      skipped += 1;
      continue;
    }

    const created = await prisma.vehicle.create({
      data: {
        year: mapped.data.year,
        make: mapped.data.make,
        model: mapped.data.model,
        trim: mapped.data.trim,
        vin: mapped.data.vin,
        stockNumber: mapped.data.stockNumber,
        mileage: mapped.data.mileage,
        color: mapped.data.color,
        titleStatus: mapped.data.titleStatus,
        purchasePrice: toCentsFromInput(String(mapped.data.purchasePrice)),
        purchaseDate: new Date(),
        status: "AVAILABLE",
        notes: mapped.data.notes,
      },
    }).catch(() => null);

    if (created) imported += 1;
    else skipped += 1;

    if (imported >= 500) break;
  }

  return NextResponse.redirect(new URL(`/app/vehicles?imported=${imported}&skipped=${skipped}`, req.url));
}
