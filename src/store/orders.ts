"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order } from "@/lib/types";

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
}

/** الطلبات تُخزَّن محلياً لأغراض العرض — البنية جاهزة للربط بخدمة حقيقية لاحقاً */
export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders] })),
    }),
    { name: "saraya-orders" }
  )
);
