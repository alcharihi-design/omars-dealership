import { prisma } from "@/lib/prisma";
import { Nav } from "@/components/Nav";
import { FormRow } from "@/components/FormRow";

export default async function NewDeal({ searchParams }: { searchParams: Promise<{ vehicleId?: string }> }) {
  const sp = await searchParams;
  const [vehicles, customers] = await Promise.all([
    prisma.vehicle.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.customer.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-4">
      <Nav active="deals" />
      <div className="card p-4">
        <div className="text-xl font-semibold">Create deal</div>
        <form className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3" action="/api/deals/create" method="post">
          <FormRow label="Vehicle (optional)">
            <select name="vehicleId" className="input" defaultValue={sp.vehicleId || ""}>
              <option value="">— None —</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.year} {v.make} {v.model} ({v.stockNumber || v.vin || v.id.slice(0,6)})</option>
              ))}
            </select>
          </FormRow>
          <FormRow label="Customer (optional)">
            <select name="customerId" className="input" defaultValue="">
              <option value="">— None —</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.fullName} ({c.phone || c.email || "no contact"})</option>
              ))}
            </select>
          </FormRow>
          <FormRow label="Sale Price (USD)"><input name="salePrice" className="input" placeholder="11000" /></FormRow>
          <FormRow label="Down Payment (USD)"><input name="downPayment" className="input" placeholder="2000" /></FormRow>
          <FormRow label="Taxes (USD)"><input name="taxes" className="input" placeholder="900" /></FormRow>
          <FormRow label="Fees (USD)"><input name="fees" className="input" placeholder="250" /></FormRow>
          <FormRow label="Status">
            <select name="status" className="input" defaultValue="DRAFT">
              <option value="DRAFT">DRAFT</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELED">CANCELED</option>
            </select>
          </FormRow>
          <FormRow label="Sold Date">
            <input name="soldDate" className="input" type="date" />
          </FormRow>
          <FormRow label="Notes"><textarea name="notes" className="input" rows={3} /></FormRow>

          <div className="md:col-span-2 flex gap-2">
            <button className="btn btn-primary" type="submit">Save</button>
            <a className="btn" href="/app/deals">Cancel</a>
          </div>
        </form>
      </div>
    </div>
  );
}
