import "dotenv/config";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const url = new URL(process.env.DATABASE_URL || "");
if (url.hostname !== "localhost" || url.port !== "54329")
  throw new Error(
    "Database checks only run against the dedicated local Docker database on localhost:54329.",
  );
url.pathname = "/freshcart_checks";
try {
  execFileSync(
    "docker",
    [
      "exec",
      "freshcart-local-db",
      "createdb",
      "-U",
      "freshcart",
      "freshcart_checks",
    ],
    { stdio: "pipe" },
  );
} catch (error) {
  if (!String(error.stderr).includes("already exists")) throw error;
}
const env = {
  ...process.env,
  DATABASE_URL: url.toString(),
  DIRECT_URL: url.toString(),
  FRESHCART_ISOLATED_TEST: "1",
};
mkdirSync(".local", { recursive: true });
writeFileSync(
  ".local/test.env",
  `DATABASE_URL=${url}\nDIRECT_URL=${url}\nAUTH_SECRET=${process.env.AUTH_SECRET}\nAUTH_URL=http://localhost:3002\nPAYMENT_MODE=dodo_simulation\nSEED_ADMIN_EMAIL=${process.env.SEED_ADMIN_EMAIL ?? ""}\nSEED_ADMIN_PASSWORD=${process.env.SEED_ADMIN_PASSWORD ?? ""}\n`,
);
for (const args of [
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  ["--import", "tsx", "prisma/seed.ts"],
  [
    "node_modules/vitest/vitest.mjs",
    "run",
    "--config",
    "vitest.integration.config.mts",
  ],
]) {
  const result = spawnSync(process.execPath, args, { env, stdio: "inherit" });
  if (result.status) process.exit(result.status);
}
