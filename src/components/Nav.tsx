import Link from "next/link";

export function Nav({ active }: { active: string }) {
  const items = [
    { href: "/app", label: "Dashboard", key: "dash" },
    { href: "/app/vehicles", label: "Vehicles", key: "vehicles" },
    { href: "/app/customers", label: "Customers", key: "customers" },
    { href: "/app/deals", label: "Deals", key: "deals" },
    { href: "/app/expenses", label: "Expenses", key: "expenses" },
    { href: "/app/import", label: "Import", key: "import" },
    { href: "/app/reports", label: "Reports", key: "reports" },
  ];

  return (
    <div className="card p-3 flex items-center gap-2">
      <div className="font-semibold px-2">Omar&apos;s Dealership</div>
      <div className="flex flex-wrap gap-2">
        {items.map((it) => (
          <Link
            key={it.key}
            href={it.href}
            className={"btn " + (active === it.key ? "btn-primary" : "")}
          >
            {it.label}
          </Link>
        ))}
      </div>
      <div className="flex-1" />
      <form action="/api/auth/logout" method="post">
        <button className="btn" type="submit">Logout</button>
      </form>
    </div>
  );
}
