import { auth } from "@/server/auth";
import { db, configured } from "@/server/db";
import { Admin } from "@/components/admin";
import { redirect } from "next/navigation";
import Link from "next/link";
export const dynamic = "force-dynamic";
export default async function AdminPage({
  params,
}: {
  params: Promise<{ resource?: string[] }>;
}) {
  if (!configured)
    return (
      <div className="container py-16 flex justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[#e8eaed] bg-white p-8 text-center space-y-3">
          <h1 className="text-xl font-bold text-slate-900 m-0">
            Admin setup required
          </h1>
          <p className="text-sm text-slate-500 m-0">
            Configure the database, run migrations and seed a private admin
            account to manage your store.
          </p>
        </div>
      </div>
    );
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/admin");
  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (user?.role !== "ADMIN")
    return (
      <div className="container py-16 flex justify-center">
        <div className="w-full max-w-md rounded-2xl border border-[#e8eaed] bg-white p-8 text-center space-y-4">
          <div className="space-y-1.5">
            <h1 className="text-xl font-bold text-slate-900 m-0">
              Access denied
            </h1>
            <p className="text-sm text-slate-500 m-0">
              This area is restricted to store administrators. Sign out from{" "}
              <strong>{user?.email ?? "your current account"}</strong> and sign
              in with your admin account.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <Link href="/account" className="button">
              Go to account to sign out
            </Link>
            <Link href="/shop" className="button secondary">
              Back to shop
            </Link>
          </div>
        </div>
      </div>
    );
  const { resource } = await params;
  return <Admin resource={resource?.[0] ?? "dashboard"} />;
}
