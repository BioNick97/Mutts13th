/**
 * Barrel for the DB repository layer.
 *
 * Consumers (pages, API routes, server actions) should import from
 * `@/lib/repo` — never reach into `@/lib/db` or Prisma directly. This
 * gives us one place to swap implementations, add caching, or wrap in
 * audit logs without a codebase-wide sweep.
 */
export * as site from "./site";
export * as menu from "./menu";
export * as orders from "./orders";
export { logAudit } from "./audit";
