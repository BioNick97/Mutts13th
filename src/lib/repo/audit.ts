/**
 * Lightweight audit-log helper.
 *
 * Every admin mutation should call this after a successful save so we
 * can answer "who edited the menu last Tuesday?" without reconstructing
 * it from app logs. Never raises — a broken audit write must not break
 * a real user-facing save.
 */
import { prisma } from "@/lib/db";

export type AuditEvent = {
  action: string; // e.g. "menu.save", "hours.update"
  entity: string; // "menu" | "site" | "order"
  entityId?: string;
  /** Label for the actor when we don't have an AdminUser row yet. */
  actorLabel?: string;
  actorId?: number;
  metadata?: Record<string, unknown>;
};

export async function logAudit(event: AuditEvent): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action: event.action,
        entity: event.entity,
        entityId: event.entityId ?? null,
        actorLabel: event.actorLabel ?? null,
        actorId: event.actorId ?? null,
        metadata: (event.metadata ?? null) as never,
      },
    });
  } catch (err) {
    // Log and swallow — an audit failure should never block the caller.
    console.warn("[audit] failed to persist event", event.action, err);
  }
}
