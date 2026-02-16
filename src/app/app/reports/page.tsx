import { prisma } from "@/lib/prisma";
import { Nav } from "@/components/Nav";
import { formatMoneyFromCents } from "@/lib/money";

function getQuarter(d: Date) {
  const m = d.getMonth(); // 0-11
  return Math.floor(m / 3) + 1; // 1-4
}

export default async function Reports() {
  const [expenses, deals] = await Promise.all([
    prisma.expense.findMany(),
    prisma.deal.findMany({
      include: {
        vehicle: { include: { expenses: true } },
        customer: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const expenseTotal = expenses.reduce((a, e) => a + e.amount, 0);

  const completed = deals.filter((d) => d.status === "COMPLETED" && d.vehicle && d.salePrice != null);

  const perVehicle = completed.map((d) => {
    const purchase = d.vehicle?.purchasePrice || 0;
    const exp = d.vehicle?.expenses.reduce((a, e) => a + e.amount, 0) || 0;
    const taxes = d.taxes || 0;
    const fees = d.fees || 0;
    const sale = d.salePrice || 0;
    const profit = sale - purchase - exp - taxes - fees;

    return {
      dealId: d.id,
      soldDate: (d.soldDate || d.updatedAt || d.createdAt),
      vehicle: `${d.vehicle!.year} ${d.vehicle!.make} ${d.vehicle!.model}`,
      vin: d.vehicle!.vin || "-",
      sale,
      purchase,
      expenses: exp,
      taxes,
      fees,
      profit,
      customer: d.customer?.fullName || "-",
    };
  });

  const profitTotal = perVehicle.reduce((a, r) => a + r.profit, 0);

  const byYear = new Map<number, { revenue: number; cost: number; profit: number; count: number }>();
  const byQuarter = new Map<string, { revenue: number; cost: number; profit: number; count: number }>();

  for (const r of perVehicle) {
    const dt = r.soldDate;
    const year = dt.getFullYear();
    const q = getQuarter(dt);
    const key = `${year}-Q${q}`;
    const cost = r.purchase + r.expenses + r.taxes + r.fees;

    const y = byYear.get(year) || { revenue: 0, cost: 0, profit: 0, count: 0 };
    y.revenue += r.sale;
    y.cost += cost;
    y.profit += r.profit;
    y.count += 1;
    byYear.set(year, y);

    const qq = byQuarter.get(key) || { revenue: 0, cost: 0, profit: 0, count: 0 };
    qq.revenue += r.sale;
    qq.cost += cost;
    qq.profit += r.profit;
    qq.count += 1;
    byQuarter.set(key, qq);
  }

  const yearsSorted = [...byYear.entries()].sort((a, b) => b[0] - a[0]);
  const quartersSorted = [...byQuarter.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));

  const byCategory = new Map<string, number>();
  for (const e of expenses) byCategory.set(e.category, (byCategory.get(e.category) || 0) + e.amount);

  return (
    <div className="space-y-4">
      <Nav active="reports" />

      <div className="card p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
  <div className="text-xl font-semibold">Reports</div>
  <div className="flex flex-wrap gap-2">
    <a className="btn" href="/api/reports/export?type=perVehicle&format=csv">Export Per-Vehicle CSV</a>
    <a className="btn" href="/api/reports/export?type=quarterly&format=csv">Export Quarterly CSV</a>
    <a className="btn" href="/api/reports/export?type=yearly&format=csv">Export Yearly CSV</a>
    <a className="btn" href="/app/reports/print?section=perVehicle" target="_blank" rel="noreferrer">Print Per-Vehicle</a>
    <a className="btn" href="/app/reports/print?section=quarterly" target="_blank" rel="noreferrer">Print Quarterly</a>
    <a className="btn" href="/app/reports/print?section=yearly" target="_blank" rel="noreferrer">Print Yearly</a>
  </div>
</div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="card p-3">
            <div className="text-sm text-gray-600">Total expenses (all time)</div>
            <div className="text-lg font-semibold">{formatMoneyFromCents(expenseTotal)}</div>
          </div>
          <div className="card p-3">
            <div className="text-sm text-gray-600">Total profit (completed deals)</div>
            <div className="text-lg font-semibold">{formatMoneyFromCents(profitTotal)}</div>
          </div>
          <div className="card p-3">
            <div className="text-sm text-gray-600">Completed deals</div>
            <div className="text-lg font-semibold">{perVehicle.length}</div>
          </div>
        </div>

        <div>
          <div className="text-lg font-semibold">Profit per vehicle (detailed)</div>
          <div className="mt-2 overflow-x-auto">
            <table className="table min-w-[1200px]">
              <thead>
                <tr>
                  <th className="th">Sold Date</th>
                  <th className="th">Vehicle</th>
                  <th className="th">VIN</th>
                  <th className="th">Customer</th>
                  <th className="th">Sale</th>
                  <th className="th">Purchase</th>
                  <th className="th">Expenses</th>
                  <th className="th">Taxes</th>
                  <th className="th">Fees</th>
                  <th className="th">Profit</th>
                </tr>
              </thead>
              <tbody>
                {perVehicle.map((r) => (
                  <tr key={r.dealId}>
                    <td className="td">{r.soldDate.toISOString().slice(0, 10)}</td>
                    <td className="td">{r.vehicle}</td>
                    <td className="td font-mono">{r.vin}</td>
                    <td className="td">{r.customer}</td>
                    <td className="td">{formatMoneyFromCents(r.sale)}</td>
                    <td className="td">{formatMoneyFromCents(r.purchase)}</td>
                    <td className="td">{formatMoneyFromCents(r.expenses)}</td>
                    <td className="td">{formatMoneyFromCents(r.taxes)}</td>
                    <td className="td">{formatMoneyFromCents(r.fees)}</td>
                    <td className="td font-semibold">{formatMoneyFromCents(r.profit)}</td>
                  </tr>
                ))}
                {perVehicle.length === 0 ? (
                  <tr>
                    <td className="td" colSpan={10}>No completed deals yet.</td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="card p-3">
            <div className="text-lg font-semibold">Quarterly profit</div>
            <div className="mt-2 overflow-x-auto">
              <table className="table min-w-[520px]">
                <thead>
                  <tr>
                    <th className="th">Quarter</th>
                    <th className="th">Deals</th>
                    <th className="th">Revenue</th>
                    <th className="th">Cost</th>
                    <th className="th">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {quartersSorted.map(([k, v]) => (
                    <tr key={k}>
                      <td className="td"><span className="badge">{k}</span></td>
                      <td className="td">{v.count}</td>
                      <td className="td">{formatMoneyFromCents(v.revenue)}</td>
                      <td className="td">{formatMoneyFromCents(v.cost)}</td>
                      <td className="td font-semibold">{formatMoneyFromCents(v.profit)}</td>
                    </tr>
                  ))}
                  {quartersSorted.length === 0 ? (
                    <tr><td className="td" colSpan={5}>No data yet.</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card p-3">
            <div className="text-lg font-semibold">Yearly profit</div>
            <div className="mt-2 overflow-x-auto">
              <table className="table min-w-[520px]">
                <thead>
                  <tr>
                    <th className="th">Year</th>
                    <th className="th">Deals</th>
                    <th className="th">Revenue</th>
                    <th className="th">Cost</th>
                    <th className="th">Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {yearsSorted.map(([year, v]) => (
                    <tr key={year}>
                      <td className="td"><span className="badge">{year}</span></td>
                      <td className="td">{v.count}</td>
                      <td className="td">{formatMoneyFromCents(v.revenue)}</td>
                      <td className="td">{formatMoneyFromCents(v.cost)}</td>
                      <td className="td font-semibold">{formatMoneyFromCents(v.profit)}</td>
                    </tr>
                  ))}
                  {yearsSorted.length === 0 ? (
                    <tr><td className="td" colSpan={5}>No data yet.</td></tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <div className="text-lg font-semibold">Expenses by category</div>
          <div className="mt-2 overflow-x-auto">
            <table className="table min-w-[500px]">
              <thead>
                <tr><th className="th">Category</th><th className="th">Total</th></tr>
              </thead>
              <tbody>
                {[...byCategory.entries()].sort((a,b)=>b[1]-a[1]).map(([cat,total]) => (
                  <tr key={cat}>
                    <td className="td"><span className="badge">{cat}</span></td>
                    <td className="td">{formatMoneyFromCents(total)}</td>
                  </tr>
                ))}
                {byCategory.size===0 ? <tr><td className="td" colSpan={2}>No expenses yet.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="text-xs text-gray-500">
          Profit formula: Sale - Purchase - Vehicle Expenses - Taxes - Fees.
        </div>
      </div>
    </div>
  );
}
