"use client";

/**
 * Client-side cart store.
 *
 * Zustand + localStorage. Deliberately small: the order endpoint is the
 * source of truth once the order is placed.
 */
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartLine, MenuItem } from "@/types";

export const TAX_RATE = 0.07; // Osceola County FL, approx.

type CartState = {
  lines: CartLine[];
  add: (item: MenuItem, qty?: number) => void;
  remove: (itemId: string) => void;
  setQuantity: (itemId: string, qty: number) => void;
  setNotes: (itemId: string, notes: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (item, qty = 1) =>
        set((state) => {
          const existing = state.lines.find((l) => l.itemId === item.id);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.itemId === item.id
                  ? { ...l, quantity: l.quantity + qty }
                  : l,
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              {
                itemId: item.id,
                name: item.name,
                price: item.price,
                quantity: qty,
              },
            ],
          };
        }),
      remove: (itemId) =>
        set((state) => ({
          lines: state.lines.filter((l) => l.itemId !== itemId),
        })),
      setQuantity: (itemId, qty) =>
        set((state) => ({
          lines:
            qty <= 0
              ? state.lines.filter((l) => l.itemId !== itemId)
              : state.lines.map((l) =>
                  l.itemId === itemId ? { ...l, quantity: qty } : l,
                ),
        })),
      setNotes: (itemId, notes) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.itemId === itemId ? { ...l, notes } : l,
          ),
        })),
      clear: () => set({ lines: [] }),
    }),
    { name: "mutts-cart-v1" },
  ),
);

export function cartTotals(lines: CartLine[]) {
  // Null prices contribute 0 to the total. That keeps the math correct
  // for a menu where some items don't have prices printed yet.
  const subtotal = lines.reduce(
    (s, l) => s + (l.price ?? 0) * l.quantity,
    0,
  );
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;
  return { subtotal, tax, total };
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((s, l) => s + l.quantity, 0);
}
