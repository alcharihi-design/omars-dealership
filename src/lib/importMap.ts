export type AuctionSource = "COPART" | "IAAI" | "MANHEIM" | "OTHER";

function pick(obj: Record<string, any>, keys: string[]) {
  for (const k of keys) {
    const found = Object.keys(obj).find((h) => h.trim().toLowerCase() === k.trim().toLowerCase());
    if (found && obj[found] != null && String(obj[found]).trim() !== "") return obj[found];
  }
  return undefined;
}

function num(v: any): number | undefined {
  if (v == null) return undefined;
  const n = Number(String(v).replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : undefined;
}

export function mapRowToVehicle(row: Record<string, any>, source: AuctionSource) {
  const year = num(pick(row, ["year", "model year", "vehicle year"])) ?? undefined;
  const make = String(pick(row, ["make", "vehicle make", "manufacturer"]) ?? "").trim();
  const model = String(pick(row, ["model", "vehicle model"]) ?? "").trim();
  const vin = String(pick(row, ["vin", "vin#", "vin number"]) ?? "").trim() || undefined;

  const mileage = num(pick(row, ["odometer", "mileage", "miles", "odometer reading"]));
  const color = String(pick(row, ["color", "exterior color", "ext color"]) ?? "").trim() || undefined;
  const titleStatus = String(pick(row, ["title", "title status", "title type", "damage type", "salvage"]) ?? "").trim() || undefined;

  const purchasePrice =
    num(pick(row, ["purchase price", "price", "sale price", "bid", "high bid", "buy it now", "total", "amount"])) ?? 0;

  const stockNumber =
    String(pick(row, ["stock", "stock number", "lot", "lot#", "lot number", "unit"]) ?? "").trim() || undefined;

  const trim = String(pick(row, ["trim", "series"]) ?? "").trim() || undefined;

  const notes = `Imported from ${source} • Lot/Stock: ${stockNumber || "-"} • ${new Date().toISOString().slice(0, 10)}`;

  const ok = Boolean(year && make && model);

  return {
    ok,
    data: {
      year: year ?? 2000,
      make: make || "Unknown",
      model: model || "Unknown",
      trim,
      vin,
      stockNumber,
      mileage: mileage ? Math.round(mileage) : undefined,
      color,
      titleStatus,
      purchasePrice, // dollars
      notes,
    },
  };
}
