import { requireUser } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  const user = await requireUser();
  if (user) redirect("/app");

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card w-full max-w-md p-6">
        <div className="text-2xl font-semibold">Sign in</div>
        <div className="text-sm text-gray-600 mt-1">
          Default admin: <span className="font-mono">admin@omarsdealership.local</span> / <span className="font-mono">Admin123!</span>
        </div>

        <form className="mt-6 space-y-3" action="/api/auth/login" method="post">
          <div>
            <label className="text-sm">Email</label>
            <input name="email" className="input mt-1" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="text-sm">Password</label>
            <input name="password" className="input mt-1" type="password" required />
          </div>
          <button className="btn btn-primary w-full" type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}
