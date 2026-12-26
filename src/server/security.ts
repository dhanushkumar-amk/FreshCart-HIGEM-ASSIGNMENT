import "server-only";
import { db } from "./db";
export class AppError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = "INVALID_REQUEST",
  ) {
    super(message);
  }
}
export function simulationOnly() {
  if ((process.env.PAYMENT_MODE ?? "dodo_simulation") !== "dodo_simulation")
    throw new AppError(503, "Checkout requires PAYMENT_MODE=dodo_simulation");
}
const buckets = new Map<string, { count: number; expires: number }>();
export function throttle(key: string, limit = 10) {
  const now = Date.now();
  if (buckets.size > 10000)
    for (const [k, v] of buckets) if (v.expires < now) buckets.delete(k);
  const b = buckets.get(key);
  if (b && b.expires > now) {
    if (b.count >= limit)
      throw new AppError(429, "Too many attempts. Try again in 15 minutes.");
    b.count++;
  } else buckets.set(key, { count: 1, expires: now + 900000 });
}
export async function currentUser(id?: string, admin = false) {
  if (!id) throw new AppError(401, "Please sign in");
  const user = await db.user.findUnique({ where: { id } });
  if (!user) throw new AppError(401, "Please sign in");
  if (admin && user.role !== "ADMIN")
    throw new AppError(403, "Administrator access required");
  return user;
}
