import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { formatMoneyFromCents } from "@/lib/money";
import { toCSV } from "@/lib/csv";

function getQuarter(d: Date) {
  return Math.floor(d.getMonth() / 3) + 1;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const type = (url.searchParams.get("type") || "perVehicle").toLowerCase();
  const format = (url.searchParams.get("format") || "csv").toLowerCase();

  const deals = await prisma.deal.findMany({
    include: { vehicle: { include: { expenses: true } }, customer: true },
  });

  const completed = deals.filter((d) => d.status === "COMPLETED" && d.vehicle && d.salePrice != null);

  const perVehicle = completed.map((d) => {
    const purchase = d.vehicle!.purchasePrice || 0;
    const exp = d.vehicle!.expenses.reduce((a, e) => a + e.amount, 0) || 0;
    const taxes = d.taxes || 0;
    const fees = d.fees || 0;
    const sale = d.salePrice || 0;
    const profit = sale - purchase - exp - taxes - fees;

    const soldDate = (d.soldDate || d.updatedAt || d.createdAt);
    return {
      "Sold Date": soldDate.toISOString().slice(0, 10),
      "Vehicle": `${d.vehicle!.year} ${d.vehicle!.make} ${d.vehicle!.model}`,
      "VIN": d.vehicle!.vin || "",
      "Customer": d.customer?.fullName || "",
      "Sale": formatMoneyFromCents(sale),
      "Purchase": formatMoneyFromCents(purchase),
      "Expenses": formatMoneyFromCents(exp),
      "Taxes": formatMoneyFromCents(taxes),
      "Fees": formatMoneyFromCents(fees),
      "Profit": formatMoneyFromCents(profit),
    };
  });

  if (format !== "csv") {
    return NextResponse.json({ error: "Only CSV supported for now." }, { status: 400 });
  }

  if (type === "pervehicle") {
    const headers = ["Sold Date","Vehicle","VIN","Customer","Sale","Purchase","Expenses","Taxes","Fees","Profit"];
    const csv = toCSV(headers, perVehicle);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="profit-per-vehicle.csv"`,
      },
    });
  }

  // Quarterly
  if (type === "quarterly") {
    const byQuarter = new Map<string, { Deals: number; Revenue: number; Cost: number; Profit: number }>();
    for (const d of completed) {
      const soldDate = (d.soldDate || d.updatedAt || d.createdAt);
      const key = `${soldDate.getFullYear()}-Q${getQuarter(soldDate)}`;

      const purchase = d.vehicle!.purchasePrice || 0;
      const exp = d.vehicle!.expenses.reduce((a, e) => a + e.amount, 0) || 0;
      const taxes = d.taxes || 0;
      const fees = d.fees || 0;
      const sale = d.salePrice || 0;

      const cost = purchase + exp + taxes + fees;
      const profit = sale - cost;

      const cur = byQuarter.get(key) || { Deals: 0, Revenue: 0, Cost: 0, Profit: 0 };
      cur.Deals += 1;
      cur.Revenue += sale;
      cur.Cost += cost;
      cur.Profit += profit;
      byQuarter.set(key, cur);
    }

    const rows = [...byQuarter.entries()]
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([Quarter, v]) => ({
        Quarter,
        Deals: v.Deals,
        Revenue: formatMoneyFromCents(v.Revenue),
        Cost: formatMoneyFromCents(v.Cost),
        Profit: formatMoneyFromCents(v.Profit),
      }));

    const headers = ["Quarter","Deals","Revenue","Cost","Profit"];
    const csv = toCSV(headers, rows);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="profit-quarterly.csv"`,
      },
    });
  }

  // Yearly
  if (type === "yearly") {
    const byYear = new Map<string, { Deals: number; Revenue: number; Cost: number; Profit: number }>();
    for (const d of completed) {
      const soldDate = (d.soldDate || d.updatedAt || d.createdAt);
      const key = `${soldDate.getFullYear()}`;

      const purchase = d.vehicle!.purchasePrice || 0;
      const exp = d.vehicle!.expenses.reduce((a, e) => a + e.amount, 0) || 0;
      const taxes = d.taxes || 0;
      const fees = d.fees || 0;
      const sale = d.salePrice || 0;

      const cost = purchase + exp + taxes + fees;
      const profit = sale - cost;

      const cur = byYear.get(key) || { Deals: 0, Revenue: 0, Cost: 0, Profit: 0 };
      cur.Deals += 1;
      cur.Revenue += sale;
      cur.Cost += cost;
      cur.Profit += profit;
      byYear.set(key, cur);
    }

    const rows = [...byYear.entries()]
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .map(([Year, v]) => ({
        Year,
        Deals: v.Deals,
        Revenue: formatMoneyFromCents(v.Revenue),
        Cost: formatMoneyFromCents(v.Cost),
        Profit: formatMoneyFromCents(v.Profit),
      }));

    const headers = ["Year","Deals","Revenue","Cost","Profit"];
    const csv = toCSV(headers, rows);
    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="profit-yearly.csv"`,
      },
    });
  }

  return NextResponse.json({ error: "Unknown type. Use perVehicle, quarterly, yearly." }, { status: 400 });
}
