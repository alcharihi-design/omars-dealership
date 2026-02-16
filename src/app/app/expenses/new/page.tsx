import { prisma } from "@/lib/prisma";
import { Nav } from "@/components/Nav";
import { FormRow } from "@/components/FormRow";

export default async function NewExpense({ searchParams }: { searchParams: Promise<{ vehicleId?: string }> }) {
  const sp = await searchParams;
  const vehicles = await prisma.vehicle.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-4">
      <Nav active="expenses" />
      <div className="card p-4">
        <div className="text-xl font-semibold">Add expense</div>
        <form className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3" action="/api/expenses/create" method="post">
          <FormRow label="Vehicle (optional)">
            <select name="vehicleId" className="input" defaultValue={sp.vehicleId || ""}>
              <option value="">— None —</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.year} {v.make} {v.model} ({v.stockNumber || v.vin || v.id.slice(0,6)})</option>
              ))}
            </select>
          </FormRow>
          <FormRow label="Category">
            <input name="category" className="input" placeholder="Shipping / Auction / Repair / DMV ..." required />
          </FormRow>
          <FormRow label="Amount (USD)">
            <input name="amount" className="input" placeholder="350" required />
          </FormRow>
          <FormRow label="Date">
            <input name="date" className="input" type="date" />
          </FormRow>
          <FormRow label="Description">
            <input name="description" className="input" placeholder="Optional" />
          </FormRow>

          <div className="md:col-span-2 flex gap-2">
            <button className="btn btn-primary" type="submit">Save</button>
            <a className="btn" href="/app/expenses">Cancel</a>
          </div>
        </form>
      </div>
    </div>
  );
}
