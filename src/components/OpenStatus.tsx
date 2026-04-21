import clsx from "clsx";
import type { SiteConfig } from "@/types";
import { getOpenStatus } from "@/lib/hours";

type Props = {
  site: SiteConfig;
  className?: string;
  compact?: boolean;
};

/**
 * Renders a little "dot + label" open/closed pill.
 * Server-rendered. Revalidated every minute in the pages that use it.
 */
export default function OpenStatus({ site, className, compact = false }: Props) {
  const status = getOpenStatus(site);

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold",
        status.isOpen
          ? "bg-green-100 text-green-900"
          : "bg-char-900/10 text-char-800",
        className,
      )}
      aria-label={status.label}
    >
      <span
        className={clsx(
          "h-2.5 w-2.5 rounded-full",
          status.isOpen ? "bg-green-600 animate-pulse" : "bg-char-700",
        )}
      />
      {compact ? (status.isOpen ? "Open" : "Closed") : status.label}
    </span>
  );
}
