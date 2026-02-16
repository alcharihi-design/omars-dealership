import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Nav } from "@/components/Nav";
import { formatMoneyFromCents } from "@/lib/money";

export default async function DealsPage() {
  const deals = await prisma.deal.findMany({ orderBy: { createdAt: "desc" }, include: { vehicle: true, customer: true } });
  return (
    <div className="space-y-4">
      <Nav active="deals" />
      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">Deals</div>
        <Link className="btn btn-primary" href="/app/deals/new">Create deal</Link>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="table min-w-[1000px]">
          <thead>
            <tr>
              <th className="th">Status</th>
              <th className="th">Customer</th>
              <th className="th">Vehicle</th>
              <th className="th">Sale</th>
              <th className="th">Profit</th>
              <th className="th">Created</th>
              <th className="th"></th>
            </tr>
          </thead>
          <tbody>
            {deals.map(d => (
              <tr key={d.id}>
                <td className="td"><span className="badge">{d.status}</span></td>
                <td className="td">{d.customer?.fullName || "-"}</td>
                <td className="td">{d.vehicle ? `${d.vehicle.year} ${d.vehicle.make} ${d.vehicle.model}` : "-"}</td>
                <td className="td">{d.salePrice != null ? formatMoneyFromCents(d.salePrice) : "-"}</td>
                <td className="td">{d.profit != null ? formatMoneyFromCents(d.profit) : "-"}</td>
                <td className="td">{d.createdAt.toISOString().slice(0,10)}</td>
                <td className="td text-right"><Link className="btn" href={`/app/deals/${d.id}`}>Open</Link></td>
              </tr>
            ))}
            {deals.length === 0 ? (
              <tr><td className="td" colSpan={7}>No deals yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
