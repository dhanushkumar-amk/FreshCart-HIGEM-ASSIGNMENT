import "server-only";
import { PrismaClient } from "@prisma/client";
import { validateEnvironment } from "./env";
const env = validateEnvironment();
const globalDb = globalThis as unknown as { prisma?: PrismaClient };
export const db = globalDb.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") globalDb.prisma = db;
export const configured = Boolean(env.DATABASE_URL);
