import { prisma } from "@/lib/prisma";
import { Nav } from "@/components/Nav";
import { FormRow } from "@/components/FormRow";
import { formatMoneyFromCents } from "@/lib/money";
import Link from "next/link";

export default async function VehicleDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vehicle = await prisma.vehicle.findUnique({
    where: { id },
    include: { expenses: { orderBy: { date: "desc" } }, deal: true },
  });
  if (!vehicle) return <div className="p-6">Not found</div>;

  const expenseTotal = vehicle.expenses.reduce((a,e)=>a+e.amount,0);

  return (
    <div className="space-y-4">
      <Nav active="vehicles" />
      <div className="card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-xl font-semibold">{vehicle.year} {vehicle.make} {vehicle.model} {vehicle.trim || ""}</div>
            <div className="text-sm text-gray-600 mt-1">
              Stock: <span className="font-mono">{vehicle.stockNumber || "-"}</span> • VIN: <span className="font-mono">{vehicle.vin || "-"}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Link className="btn" href={`/app/expenses/new?vehicleId=${vehicle.id}`}>Add expense</Link>
            <form action="/api/vehicles/delete" method="post">
              <input type="hidden" name="id" value={vehicle.id} />
              <button className="btn" type="submit">Delete</button>
            </form>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
          <div className="card p-3">
            <div className="text-sm text-gray-600">Purchase Price</div>
            <div className="text-lg font-semibold">{formatMoneyFromCents(vehicle.purchasePrice)}</div>
          </div>
          <div className="card p-3">
            <div className="text-sm text-gray-600">Expenses Total</div>
            <div className="text-lg font-semibold">{formatMoneyFromCents(expenseTotal)}</div>
          </div>
          <div className="card p-3">
            <div className="text-sm text-gray-600">Status</div>
            <div className="text-lg font-semibold"><span className="badge">{vehicle.status}</span></div>
          </div>
        </div>

        <div className="mt-5 text-lg font-semibold">Edit vehicle</div>
        <form className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3" action="/api/vehicles/update" method="post">
          <input type="hidden" name="id" value={vehicle.id} />
          <FormRow label="Stock Number">
            <input name="stockNumber" className="input" defaultValue={vehicle.stockNumber || ""} />
          </FormRow>
          <FormRow label="VIN">
            <input name="vin" className="input" defaultValue={vehicle.vin || ""} />
          </FormRow>
          <FormRow label="Year">
            <input name="year" className="input" type="number" defaultValue={vehicle.year} required />
          </FormRow>
          <FormRow label="Make">
            <input name="make" className="input" defaultValue={vehicle.make} required />
          </FormRow>
          <FormRow label="Model">
            <input name="model" className="input" defaultValue={vehicle.model} required />
          </FormRow>
          <FormRow label="Trim">
            <input name="trim" className="input" defaultValue={vehicle.trim || ""} />
          </FormRow>
          <FormRow label="Mileage">
            <input name="mileage" className="input" type="number" defaultValue={vehicle.mileage ?? ""} />
          </FormRow>
          <FormRow label="Color">
            <input name="color" className="input" defaultValue={vehicle.color || ""} />
          </FormRow>
          <FormRow label="Title Status">
            <input name="titleStatus" className="input" defaultValue={vehicle.titleStatus || ""} />
          </FormRow>
          <FormRow label="Purchase Price (USD)">
            <input name="purchasePrice" className="input" defaultValue={String(vehicle.purchasePrice / 100)} required />
          </FormRow>
          <FormRow label="Status">
            <select name="status" className="input" defaultValue={vehicle.status}>
              <option value="AVAILABLE">AVAILABLE</option>
              <option value="SOLD">SOLD</option>
              <option value="HOLD">HOLD</option>
              <option value="IN_TRANSIT">IN_TRANSIT</option>
              <option value="REPAIR">REPAIR</option>
            </select>
          </FormRow>
          <FormRow label="Notes">
            <textarea name="notes" className="input" rows={3} defaultValue={vehicle.notes || ""} />
          </FormRow>

          <div className="md:col-span-2 flex gap-2">
            <button className="btn btn-primary" type="submit">Save changes</button>
            <a className="btn" href="/app/vehicles">Back</a>
          </div>
        </form>

        <div className="mt-6 text-lg font-semibold">Expenses</div>
        <div className="mt-2 overflow-x-auto">
          <table className="table min-w-[700px]">
            <thead>
              <tr>
                <th className="th">Date</th>
                <th className="th">Category</th>
                <th className="th">Description</th>
                <th className="th">Amount</th>
              </tr>
            </thead>
            <tbody>
              {vehicle.expenses.map(e => (
                <tr key={e.id}>
                  <td className="td">{e.date.toISOString().slice(0,10)}</td>
                  <td className="td"><span className="badge">{e.category}</span></td>
                  <td className="td">{e.description || "-"}</td>
                  <td className="td">{formatMoneyFromCents(e.amount)}</td>
                </tr>
              ))}
              {vehicle.expenses.length === 0 ? (
                <tr><td className="td" colSpan={4}>No expenses yet.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="mt-6 text-lg font-semibold">Deal</div>
        <div className="mt-2">
          {vehicle.deal ? (
            <div className="card p-3">
              <div className="text-sm text-gray-600">Deal status</div>
              <div className="text-lg font-semibold">{vehicle.deal.status}</div>
              <div className="text-sm text-gray-600 mt-2">Open deal</div>
              <a className="btn mt-2" href={`/app/deals/${vehicle.deal.id}`}>Go to deal</a>
            </div>
          ) : (
            <div className="card p-3">
              <div className="text-sm text-gray-600">No deal linked to this vehicle yet.</div>
              <a className="btn mt-2" href={`/app/deals/new?vehicleId=${vehicle.id}`}>Create deal</a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
