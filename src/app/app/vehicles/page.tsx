import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatMoneyFromCents } from "@/lib/money";
import { Nav } from "@/components/Nav";

export default async function VehiclesPage() {
  const vehicles = await prisma.vehicle.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <Nav active="vehicles" />
      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">Vehicles</div>
        <Link className="btn btn-primary" href="/app/vehicles/new">Add vehicle</Link>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="table min-w-[900px]">
          <thead>
            <tr>
              <th className="th">Stock</th>
              <th className="th">VIN</th>
              <th className="th">Vehicle</th>
              <th className="th">Mileage</th>
              <th className="th">Title</th>
              <th className="th">Purchase</th>
              <th className="th">Status</th>
              <th className="th"></th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map(v => (
              <tr key={v.id}>
                <td className="td font-mono">{v.stockNumber || "-"}</td>
                <td className="td font-mono">{v.vin || "-"}</td>
                <td className="td">{v.year} {v.make} {v.model} {v.trim || ""}</td>
                <td className="td">{v.mileage?.toLocaleString() || "-"}</td>
                <td className="td">{v.titleStatus || "-"}</td>
                <td className="td">{formatMoneyFromCents(v.purchasePrice)}</td>
                <td className="td"><span className="badge">{v.status}</span></td>
                <td className="td text-right">
                  <Link className="btn" href={`/app/vehicles/${v.id}`}>Open</Link>
                </td>
              </tr>
            ))}
            {vehicles.length === 0 ? (
              <tr><td className="td" colSpan={8}>No vehicles yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
