import { prisma } from "@/lib/prisma";
import { Stat } from "@/components/Stat";
import { formatMoneyFromCents } from "@/lib/money";
import Link from "next/link";
import { Nav } from "@/components/Nav";

export default async function Dashboard() {
  const [vehicles, deals, expenses] = await Promise.all([
    prisma.vehicle.findMany(),
    prisma.deal.findMany(),
    prisma.expense.findMany(),
  ]);

  const available = vehicles.filter(v => v.status === "AVAILABLE").length;
  const sold = vehicles.filter(v => v.status === "SOLD").length;

  const expenseTotal = expenses.reduce((a,e)=>a+e.amount,0);
  const completedDeals = deals.filter(d => d.status === "COMPLETED");
  const profitTotal = completedDeals.reduce((a,d)=>a+(d.profit || 0),0);

  return (
    <div className="space-y-4">
      <Nav active="dash" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Stat label="Vehicles (Available)" value={String(available)} />
        <Stat label="Vehicles (Sold)" value={String(sold)} />
        <Stat label="Expenses (All Time)" value={formatMoneyFromCents(expenseTotal)} />
        <Stat label="Profit (Completed Deals)" value={formatMoneyFromCents(profitTotal)} />
      </div>

      <div className="card p-4">
        <div className="flex items-center justify-between">
          <div className="text-lg font-semibold">Quick actions</div>
          <div className="text-sm text-gray-600">Add inventory, customers, and close deals</div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          <Link className="btn btn-primary" href="/app/vehicles/new">Add vehicle</Link>
          <Link className="btn" href="/app/customers/new">Add customer</Link>
          <Link className="btn" href="/app/deals/new">Create deal</Link>
          <Link className="btn" href="/app/expenses/new">Add expense</Link>
        </div>
      </div>
    </div>
  );
}
