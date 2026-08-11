import type { Menu } from "@/types";

/**
 * Online ordering is opt-in and is only safe when every available item has a
 * verified price. This prevents zero-dollar orders when menu content is still
 * being prepared for a client review.
 */
export function isOnlineOrderingAvailable(
  menu: Menu,
  featureEnabled = process.env.NEXT_PUBLIC_ENABLE_ONLINE_ORDERING === "true",
): boolean {
  if (!featureEnabled) return false;

  const items = [
    ...menu.specials,
    ...menu.categories.flatMap((category) => category.items),
  ];

  const availableItems = items.filter((item) => item.available);
  return (
    availableItems.length > 0 &&
    availableItems.every((item) => item.price != null)
  );
}
