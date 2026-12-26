import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
if (existsSync(".env")) {
  console.log(".env already exists; keeping it unchanged.");
  process.exit(0);
}
mkdirSync(".local", { recursive: true });
const password = randomBytes(24).toString("hex"),
  secret = randomBytes(32).toString("hex"),
  adminPassword = randomBytes(18).toString("base64url");
const url = `postgresql://freshcart:${password}@localhost:54329/freshcart?schema=public`;
writeFileSync(
  ".local/postgres.env",
  `POSTGRES_USER=freshcart\nPOSTGRES_PASSWORD=${password}\nPOSTGRES_DB=freshcart\n`,
);
execFileSync(
  "docker",
  [
    "run",
    "-d",
    "--name",
    "freshcart-local-db",
    "-p",
    "127.0.0.1:54329:5432",
    "--env-file",
    ".local/postgres.env",
    "-v",
    "freshcart-local-data:/var/lib/postgresql/data",
    "postgres:17-alpine",
  ],
  { stdio: "pipe" },
);
writeFileSync(
  ".env",
  `DATABASE_URL=${url}\nDIRECT_URL=${url}\nAUTH_SECRET=${secret}\nAUTH_URL=http://localhost:3010\nPAYMENT_MODE=dodo_simulation\nSEED_ADMIN_EMAIL=admin@freshcart.test\nSEED_ADMIN_PASSWORD=${adminPassword}\n`,
);
console.log(
  "Created isolated local PostgreSQL on port 54329. Private admin bootstrap credentials are in .env.",
);
