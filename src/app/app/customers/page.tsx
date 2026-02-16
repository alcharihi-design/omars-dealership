import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Nav } from "@/components/Nav";

export default async function CustomersPage() {
  const customers = await prisma.customer.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-4">
      <Nav active="customers" />
      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">Customers</div>
        <Link className="btn btn-primary" href="/app/customers/new">Add customer</Link>
      </div>

      <div className="card p-4 overflow-x-auto">
        <table className="table min-w-[800px]">
          <thead>
            <tr>
              <th className="th">Name</th>
              <th className="th">Phone</th>
              <th className="th">Email</th>
              <th className="th">Created</th>
              <th className="th"></th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.id}>
                <td className="td">{c.fullName}</td>
                <td className="td">{c.phone || "-"}</td>
                <td className="td">{c.email || "-"}</td>
                <td className="td">{c.createdAt.toISOString().slice(0,10)}</td>
                <td className="td text-right">
                  <Link className="btn" href={`/app/customers/${c.id}`}>Open</Link>
                </td>
              </tr>
            ))}
            {customers.length === 0 ? (
              <tr><td className="td" colSpan={5}>No customers yet.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
