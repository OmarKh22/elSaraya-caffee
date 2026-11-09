"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, GrindType, Product, WeightOption } from "@/lib/types";
import { cartItemKey } from "@/lib/format";

interface CartState {
  items: CartItem[];
  addItem: (
    product: Product,
    opts?: { weight?: WeightOption; grind?: GrindType; qty?: number }
  ) => void;
  removeItem: (key: string) => void;
  updateQty: (key: string, qty: number) => void;
  updateVariant: (
    key: string,
    changes: { weight?: WeightOption; grind?: GrindType }
  ) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (product, opts) =>
        set((state) => {
          const weight =
            product.type === "coffee" ? opts?.weight ?? 250 : undefined;
          const grind =
            product.type === "coffee" ? opts?.grind ?? "fine" : undefined;
          const qty = Math.max(1, opts?.qty ?? 1);
          const key = cartItemKey(product.id, weight, grind);
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.key === key ? { ...i, qty: Math.min(20, i.qty + qty) } : i
              ),
            };
          }
          return { items: [...state.items, { key, productId: product.id, weight, grind, qty }] };
        }),
      removeItem: (key) =>
        set((state) => ({ items: state.items.filter((i) => i.key !== key) })),
      updateQty: (key, qty) =>
        set((state) => ({
          items:
            qty <= 0
              ? state.items.filter((i) => i.key !== key)
              : state.items.map((i) =>
                  i.key === key ? { ...i, qty: Math.min(20, qty) } : i
                ),
        })),
      updateVariant: (key, changes) =>
        set((state) => {
          const item = state.items.find((i) => i.key === key);
          if (!item) return state;
          const weight =
            "weight" in changes && changes.weight !== undefined
              ? changes.weight
              : item.weight;
          const grind =
            "grind" in changes && changes.grind !== undefined
              ? changes.grind
              : item.grind;
          const newKey = cartItemKey(item.productId, weight, grind);
          const merged = state.items.find((i) => i.key === newKey && i.key !== key);
          if (merged) {
            return {
              items: state.items
                .filter((i) => i.key !== key)
                .map((i) =>
                  i.key === newKey ? { ...i, qty: Math.min(20, i.qty + item.qty) } : i
                ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.key === key ? { ...i, key: newKey, weight, grind } : i
            ),
          };
        }),
      clear: () => set({ items: [] }),
    }),
    { name: "saraya-cart" }
  )
);
