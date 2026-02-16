import { prisma } from "@/lib/prisma";
import { formatMoneyFromCents } from "@/lib/money";

function getQuarter(d: Date) {
  return Math.floor(d.getMonth() / 3) + 1;
}

export default async function PrintReports({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  const sp = await searchParams;
  const section = (sp.section || "perVehicle").toLowerCase();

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
      soldDate,
      vehicle: `${d.vehicle!.year} ${d.vehicle!.make} ${d.vehicle!.model}`,
      vin: d.vehicle!.vin || "",
      customer: d.customer?.fullName || "",
      sale, purchase, exp, taxes, fees, profit,
    };
  }).sort((a,b)=> (a.soldDate < b.soldDate ? 1 : -1));

  const byQuarter = new Map<string, { deals: number; revenue: number; cost: number; profit: number }>();
  const byYear = new Map<string, { deals: number; revenue: number; cost: number; profit: number }>();

  for (const r of perVehicle) {
    const y = r.soldDate.getFullYear();
    const q = getQuarter(r.soldDate);
    const qKey = `${y}-Q${q}`;
    const yKey = `${y}`;
    const cost = r.purchase + r.exp + r.taxes + r.fees;

    const qq = byQuarter.get(qKey) || { deals: 0, revenue: 0, cost: 0, profit: 0 };
    qq.deals += 1;
    qq.revenue += r.sale;
    qq.cost += cost;
    qq.profit += r.profit;
    byQuarter.set(qKey, qq);

    const yy = byYear.get(yKey) || { deals: 0, revenue: 0, cost: 0, profit: 0 };
    yy.deals += 1;
    yy.revenue += r.sale;
    yy.cost += cost;
    yy.profit += r.profit;
    byYear.set(yKey, yy);
  }

  const quarters = [...byQuarter.entries()].sort((a,b)=> (a[0] < b[0] ? 1 : -1));
  const years = [...byYear.entries()].sort((a,b)=> (a[0] < b[0] ? 1 : -1));

  return (
    <html>
      <head>
        <title>Reports Print</title>
        <style>{`
          @page { size: letter; margin: 0.6in; }
          body { font-family: ui-sans-serif, system-ui, -apple-system; }
          h1 { margin: 0 0 12px; font-size: 18px; }
          .sub { color: #444; margin-bottom: 16px; font-size: 12px; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th, td { border: 1px solid #ddd; padding: 6px; vertical-align: top; }
          th { background: #f6f6f6; text-align: left; }
          .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
          .right { text-align: right; }
          .badge { display: inline-block; padding: 2px 8px; border: 1px solid #ddd; border-radius: 999px; }
        `}</style>
      </head>
      <body>
        {section === "pervehicle" ? (
          <>
            <h1>Profit per Vehicle (Detailed)</h1>
            <div className="sub">Tip: Press ⌘+P to print or Save as PDF.</div>
            <table>
              <thead>
                <tr>
                  <th>Sold Date</th><th>Vehicle</th><th>VIN</th><th>Customer</th>
                  <th className="right">Sale</th><th className="right">Purchase</th><th className="right">Expenses</th>
                  <th className="right">Taxes</th><th className="right">Fees</th><th className="right">Profit</th>
                </tr>
              </thead>
              <tbody>
                {perVehicle.map((r, i) => (
                  <tr key={i}>
                    <td>{r.soldDate.toISOString().slice(0,10)}</td>
                    <td>{r.vehicle}</td>
                    <td className="mono">{r.vin}</td>
                    <td>{r.customer}</td>
                    <td className="right">{formatMoneyFromCents(r.sale)}</td>
                    <td className="right">{formatMoneyFromCents(r.purchase)}</td>
                    <td className="right">{formatMoneyFromCents(r.exp)}</td>
                    <td className="right">{formatMoneyFromCents(r.taxes)}</td>
                    <td className="right">{formatMoneyFromCents(r.fees)}</td>
                    <td className="right"><b>{formatMoneyFromCents(r.profit)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}

        {section === "quarterly" ? (
          <>
            <h1>Quarterly Profit</h1>
            <div className="sub">Tip: Press ⌘+P to print or Save as PDF.</div>
            <table>
              <thead>
                <tr>
                  <th>Quarter</th><th className="right">Deals</th><th className="right">Revenue</th><th className="right">Cost</th><th className="right">Profit</th>
                </tr>
              </thead>
              <tbody>
                {quarters.map(([k, v]) => (
                  <tr key={k}>
                    <td><span className="badge">{k}</span></td>
                    <td className="right">{v.deals}</td>
                    <td className="right">{formatMoneyFromCents(v.revenue)}</td>
                    <td className="right">{formatMoneyFromCents(v.cost)}</td>
                    <td className="right"><b>{formatMoneyFromCents(v.profit)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}

        {section === "yearly" ? (
          <>
            <h1>Yearly Profit</h1>
            <div className="sub">Tip: Press ⌘+P to print or Save as PDF.</div>
            <table>
              <thead>
                <tr>
                  <th>Year</th><th className="right">Deals</th><th className="right">Revenue</th><th className="right">Cost</th><th className="right">Profit</th>
                </tr>
              </thead>
              <tbody>
                {years.map(([k, v]) => (
                  <tr key={k}>
                    <td><span className="badge">{k}</span></td>
                    <td className="right">{v.deals}</td>
                    <td className="right">{formatMoneyFromCents(v.revenue)}</td>
                    <td className="right">{formatMoneyFromCents(v.cost)}</td>
                    <td className="right"><b>{formatMoneyFromCents(v.profit)}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        ) : null}
      </body>
    </html>
  );
}
