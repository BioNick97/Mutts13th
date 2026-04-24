/**
 * Prisma client singleton.
 *
 * Next.js hot-reloads server files in dev, which — without a cached
 * instance — would open a new database connection per edit and quickly
 * exhaust the pool. Caching on `globalThis` sidesteps that.
 *
 * This module is server-only. Importing it from a client component
 * will fail at build time, which is what we want.
 */
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
