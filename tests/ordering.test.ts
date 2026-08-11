import { describe, expect, it } from "vitest";
import { isOnlineOrderingAvailable } from "../src/lib/ordering";
import type { Menu } from "../src/types";

function menuWithPrices(
  prices: Array<number | null>,
  available: boolean | boolean[] = true,
): Menu {
  return {
    specials: [],
    categories: [
      {
        id: "burgers",
        name: "Burgers",
        items: prices.map((price, index) => ({
          id: `item-${index}`,
          name: `Item ${index}`,
          description: "",
          price,
          available: Array.isArray(available) ? available[index] : available,
        })),
      },
    ],
  };
}

describe("isOnlineOrderingAvailable", () => {
  it("stays disabled unless the feature flag is explicitly enabled", () => {
    expect(isOnlineOrderingAvailable(menuWithPrices([10]), false)).toBe(false);
  });

  it("stays disabled when an available item has no verified price", () => {
    expect(isOnlineOrderingAvailable(menuWithPrices([10, null]), true)).toBe(false);
  });

  it("enables ordering when the flag is on and every available item is priced", () => {
    expect(isOnlineOrderingAvailable(menuWithPrices([10, 12.5]), true)).toBe(true);
  });

  it("does not require a price for unavailable items", () => {
    expect(
      isOnlineOrderingAvailable(
        menuWithPrices([10, null], [true, false]),
        true,
      ),
    ).toBe(true);
  });

  it("stays disabled when no items are available", () => {
    expect(isOnlineOrderingAvailable(menuWithPrices([null], false), true)).toBe(
      false,
    );
  });
});
