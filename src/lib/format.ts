/**
 * Formatting helpers shared between server and client code.
 */

/**
 * Render a dollar amount.
 *
 * Accepts a number-of-dollars (despite the legacy parameter name) or a
 * nullish "no price set" value, in which case it returns an empty string
 * so callers can use it directly inside a span without a guard.
 *
 * NOTE: dollar values are passed in directly; conversion from
 * `priceCents` happens in the data layer (`src/lib/repo`).
 */
export function money(amount: number | null | undefined): string {
  if (amount == null) return "";
  return `$${amount.toFixed(2)}`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
