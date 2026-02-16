import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { formatMoneyFromCents } from "@/lib/money";

export default async function ExpensesPage() {
  const expenses = await prisma.expense.findMany({ orderBy: { date: "desc" }, include: { vehicle: true } });
  return (
    <div className="space-y-4">
      <Nav active="expenses" />
      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">Expenses</div>
        <Link className="btn btn-primary" href="/app/expenses/new">Add expense</Link>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="table min-w-[900px]">
          <thead>
            <tr>
              <th className="th">Date</th>
              <th className="th">Category</th>
              <th className="th">Vehicle</th>
              <th className="th">Description</th>
              <th className="th">Amount</th>
            </tr>
          </thead>
          <tbody>
            {expenses.map(e => (
              <tr key={e.id}>
                <td className="td">{e.date.toISOString().slice(0,10)}</td>
                <td className="td"><span className="badge">{e.category}</span></td>
                <td className="td">{e.vehicle ? `${e.vehicle.year} ${e.vehicle.make} ${e.vehicle.model}` : "-"}</td>
                <td className="td">{e.description || "-"}</td>
                <td className="td">{formatMoneyFromCents(e.amount)}</td>
              </tr>
            ))}
            {expenses.length === 0 ? (
              <tr><td className="td" colSpan={5}>No expenses yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
