export function money(cents: number | null | undefined): string {
  if (cents == null) return "";
  return `$${cents.toFixed(2)}`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
