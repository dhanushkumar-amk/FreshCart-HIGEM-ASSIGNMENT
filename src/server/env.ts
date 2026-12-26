import "server-only";
import { z } from "zod";
const optional = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().optional(),
);
const schema = z.object({
  DATABASE_URL: optional,
  DIRECT_URL: optional,
  AUTH_SECRET: optional,
  AUTH_URL: z.url().optional(),
  PAYMENT_MODE: z.string().default("dodo_simulation"),
});
export function validateEnvironment() {
  const result = schema.safeParse(process.env);
  if (!result.success)
    throw new Error(
      "Invalid environment configuration. Check AUTH_URL and .env.example.",
    );
  if (
    result.data.DATABASE_URL &&
    (!result.data.AUTH_SECRET || result.data.AUTH_SECRET.length < 32)
  )
    throw new Error(
      "A database-backed app requires AUTH_SECRET with at least 32 characters.",
    );
  return result.data;
}
