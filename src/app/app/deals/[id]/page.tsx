import { prisma } from "@/lib/prisma";
import { Nav } from "@/components/Nav";
import { FormRow } from "@/components/FormRow";
import { formatMoneyFromCents } from "@/lib/money";

export default async function DealDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deal = await prisma.deal.findUnique({
    where: { id },
    include: {
      vehicle: { include: { expenses: true } },
      customer: true,
    },
  });
  if (!deal) return <div className="p-6">Not found</div>;

  const expenseTotal = deal.vehicle?.expenses.reduce((a,e)=>a+e.amount,0) || 0;
  const purchase = deal.vehicle?.purchasePrice || 0;
  const sale = deal.salePrice || 0;
  const taxes = deal.taxes || 0;
  const fees = deal.fees || 0;
  const down = deal.downPayment || 0;

  const computedProfit = sale - purchase - expenseTotal - taxes - fees; // simple model

  return (
    <div className="space-y-4">
      <Nav active="deals" />
      <div className="card p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xl font-semibold">Deal</div>
            <div className="text-sm text-gray-600 mt-1">Status: <span className="badge">{deal.status}</span></div>
          </div>
          <form action="/api/deals/delete" method="post">
            <input type="hidden" name="id" value={deal.id} />
            <button className="btn" type="submit">Delete</button>
          </form>
        
<div className="flex flex-wrap gap-2">
  <a className="btn" href={`/api/bill-of-sale/${deal.id}`} target="_blank" rel="noreferrer">
    Download Bill of Sale (PDF)
  </a>
</div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="card p-3">
            <div className="text-sm text-gray-600">Sale Price</div>
            <div className="text-lg font-semibold">{deal.salePrice != null ? formatMoneyFromCents(deal.salePrice) : "-"}</div>
          </div>
          <div className="card p-3">
            <div className="text-sm text-gray-600">Purchase + Expenses</div>
            <div className="text-lg font-semibold">{formatMoneyFromCents(purchase + expenseTotal)}</div>
          </div>
          <div className="card p-3">
            <div className="text-sm text-gray-600">Taxes + Fees</div>
            <div className="text-lg font-semibold">{formatMoneyFromCents(taxes + fees)}</div>
          </div>
          <div className="card p-3">
            <div className="text-sm text-gray-600">Profit (preview)</div>
            <div className="text-lg font-semibold">{formatMoneyFromCents(computedProfit)}</div>
          </div>
        </div>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-3" action="/api/deals/update" method="post">
          <input type="hidden" name="id" value={deal.id} />

          <FormRow label="Customer">
            <input className="input" value={deal.customer?.fullName || "—"} disabled />
          </FormRow>
          <FormRow label="Vehicle">
            <input className="input" value={deal.vehicle ? `${deal.vehicle.year} ${deal.vehicle.make} ${deal.vehicle.model}` : "—"} disabled />
          </FormRow>

          <FormRow label="Sale Price (USD)"><input name="salePrice" className="input" defaultValue={deal.salePrice != null ? String(deal.salePrice/100) : ""} /></FormRow>
          <FormRow label="Down Payment (USD)"><input name="downPayment" className="input" defaultValue={deal.downPayment != null ? String(deal.downPayment/100) : ""} /></FormRow>
          <FormRow label="Taxes (USD)"><input name="taxes" className="input" defaultValue={deal.taxes != null ? String(deal.taxes/100) : ""} /></FormRow>
          <FormRow label="Fees (USD)"><input name="fees" className="input" defaultValue={deal.fees != null ? String(deal.fees/100) : ""} /></FormRow>
          <FormRow label="Status">
            <select name="status" className="input" defaultValue={deal.status}>
              <option value="DRAFT">DRAFT</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELED">CANCELED</option>
            </select>
          </FormRow>
          <FormRow label="Sold Date">
            <input name="soldDate" className="input" type="date" defaultValue={deal.soldDate ? deal.soldDate.toISOString().slice(0,10) : ""} />
          </FormRow>
          <FormRow label="Notes"><textarea name="notes" className="input" rows={3} defaultValue={deal.notes || ""} /></FormRow>

          <div className="md:col-span-2 flex gap-2">
            <button className="btn btn-primary" type="submit">Save changes</button>
            <button className="btn" formAction="/api/deals/complete" type="submit">Complete + Save profit</button>
          </div>
        </form>

        <div className="text-sm text-gray-600">
          Down payment is stored but not used in profit formula in this simple version (profit is about the deal outcome).
        </div>
      </div>
    </div>
  );
}
