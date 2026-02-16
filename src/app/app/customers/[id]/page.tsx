import { prisma } from "@/lib/prisma";
import { Nav } from "@/components/Nav";
import { FormRow } from "@/components/FormRow";

export default async function CustomerDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({ where: { id }, include: { deals: { orderBy: { createdAt: "desc" }, include: { vehicle: true } } } });
  if (!customer) return <div className="p-6">Not found</div>;

  return (
    <div className="space-y-4">
      <Nav active="customers" />
      <div className="card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="text-xl font-semibold">{customer.fullName}</div>
          <form action="/api/customers/delete" method="post">
            <input type="hidden" name="id" value={customer.id} />
            <button className="btn" type="submit">Delete</button>
          </form>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-3" action="/api/customers/update" method="post">
          <input type="hidden" name="id" value={customer.id} />
          <FormRow label="Full name"><input name="fullName" className="input" defaultValue={customer.fullName} required /></FormRow>
          <FormRow label="Phone"><input name="phone" className="input" defaultValue={customer.phone || ""} /></FormRow>
          <FormRow label="Email"><input name="email" className="input" defaultValue={customer.email || ""} /></FormRow>
          <FormRow label="Address"><input name="address" className="input" defaultValue={customer.address || ""} /></FormRow>
          <FormRow label="Notes"><textarea name="notes" className="input" rows={3} defaultValue={customer.notes || ""} /></FormRow>
          <div className="md:col-span-2 flex gap-2">
            <button className="btn btn-primary" type="submit">Save changes</button>
            <a className="btn" href="/app/customers">Back</a>
          </div>
        </form>

        <div>
          <div className="text-lg font-semibold">Deals</div>
          <div className="mt-2 overflow-x-auto">
            <table className="table min-w-[700px]">
              <thead>
                <tr>
                  <th className="th">Status</th>
                  <th className="th">Vehicle</th>
                  <th className="th">Created</th>
                  <th className="th"></th>
                </tr>
              </thead>
              <tbody>
                {customer.deals.map(d => (
                  <tr key={d.id}>
                    <td className="td"><span className="badge">{d.status}</span></td>
                    <td className="td">{d.vehicle ? `${d.vehicle.year} ${d.vehicle.make} ${d.vehicle.model}` : "-"}</td>
                    <td className="td">{d.createdAt.toISOString().slice(0,10)}</td>
                    <td className="td text-right"><a className="btn" href={`/app/deals/${d.id}`}>Open</a></td>
                  </tr>
                ))}
                {customer.deals.length === 0 ? (
                  <tr><td className="td" colSpan={4}>No deals yet.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
