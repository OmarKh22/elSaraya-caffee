"use client";

import { create } from "zustand";
import type { Product } from "@/lib/types";
import { products as fallbackProducts } from "@/data/products";

interface CatalogState {
  /** مصدر الحقيقة: قاعدة البيانات عبر الـ API، مع بيانات ثابتة كبديل عند التعذر */
  products: Product[];
  synced: boolean;
  load: () => Promise<void>;
}

/**
 * كتالوج المنتجات المشترك — يقرأ من نفس قاعدة البيانات التي تديرها لوحة التحكم.
 * أي نشر/تعديل/إخفاء من اللوحة يظهر هنا تلقائياً.
 */
export const useCatalogStore = create<CatalogState>((set) => ({
  products: fallbackProducts,
  synced: false,
  load: async () => {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      if (!res.ok) throw new Error("failed");
      const data = await res.json();
      if (Array.isArray(data.products) && data.products.length > 0) {
        set({ products: data.products, synced: true });
      }
    } catch {
      /* بقاء البيانات الثابتة كبديل */
    }
  },
}));

export const getCatalogProduct = (id: string): Product | undefined =>
  useCatalogStore.getState().products.find((p) => p.id === id);
