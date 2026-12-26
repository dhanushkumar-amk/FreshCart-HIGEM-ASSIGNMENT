import { auth } from "@/server/auth";
import { db, configured } from "@/server/db";
import { Admin } from "@/components/admin";
import { redirect } from "next/navigation";
export const dynamic = "force-dynamic";
export default async function AdminPage({
  params,
}: {
  params: Promise<{ resource?: string[] }>;
}) {
  if (!configured)
    return (
      <div className="container page">
        <h1>Admin setup required</h1>
        <p>
          Configure the database, run migrations and seed a private admin
          account to manage your store.
        </p>
      </div>
    );
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/admin");
  const user = await db.user.findUnique({ where: { id: session.user.id } });
  if (user?.role !== "ADMIN")
    return (
      <div className="container page">
        <h1>Access denied</h1>
        <p>This area is restricted to store administrators.</p>
      </div>
    );
  const { resource } = await params;
  return <Admin resource={resource?.[0] ?? "dashboard"} />;
}
