import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Nav } from "@/components/Nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  if (!user) redirect("/login");

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-4">
      <Nav active="" />
      {children}
    </div>
  );
}
