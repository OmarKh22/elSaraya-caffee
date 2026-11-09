"use client";

import type {
  AdminOrder,
  AdminOrderRow,
  AdminProduct,
  AdminCustomerRow,
  AdminInventoryRow,
  AdminMovement,
  AdminPromotion,
  AdminNotification,
  AdminStats,
  AdminReports,
  AdminUser,
} from "./types";

/** عميل الـ API الإداري — يرفع رمز الجلسة تلقائياً */

const TOKEN_KEY = "saraya-admin-token";

export const getAdminToken = (): string | null => {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

export const setAdminToken = (token: string | null) => {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* تخزين غير متاح */
  }
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(
  path: string,
  options: RequestInit & { query?: Record<string, string | number | undefined> } = {}
): Promise<T> {
  const { query, ...init } = options;
  let url = `/api${path}`;
  if (query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== "") params.set(k, String(v));
    }
    const qs = params.toString();
    if (qs) url += `?${qs}`;
  }

  const token = getAdminToken();
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error ?? "حدث خطأ في الاتصال", res.status);
  }
  return data as T;
}

export const adminApi = {
  /* ===== المصادقة ===== */
  auth: {
    async login(username: string, password: string) {
      const data = await request<{ token: string; user: AdminUser }>(
        "/admin/auth/login",
        { method: "POST", body: JSON.stringify({ username, password }) }
      );
      setAdminToken(data.token);
      return data;
    },
    async me() {
      const data = await request<{ user: AdminUser | null }>("/admin/auth/me");
      return data.user;
    },
    async logout() {
      await request("/admin/auth/logout", { method: "POST" }).catch(() => null);
      setAdminToken(null);
    },
  },

  /* ===== المؤشرات والتقارير ===== */
  stats: (range: string, from?: string, to?: string) =>
    request<AdminStats>("/admin/stats", { query: { range, from, to } }),

  reports: (from?: string, to?: string) =>
    request<AdminReports>("/admin/reports", { query: { from, to } }),

  /* ===== المنتجات ===== */
  products: {
    list(query: {
      q?: string; category?: string; status?: string; availability?: string;
      sort?: string; page?: number; pageSize?: number;
    }) {
      return request<{
        items: AdminProduct[];
        total: number;
        filtered: number;
        page: number;
        pageCount: number;
      }>("/admin/products", { query });
    },
    get(id: string) {
      return request<AdminProduct & { description: string; gallery: string[]; notes: string[] }>(
        `/admin/products/${id}`
      );
    },
    create(body: Record<string, unknown>) {
      return request<{ id: string; slug: string }>("/admin/products", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    update(id: string, body: Record<string, unknown>) {
      return request<{ id: string; status: string }>(`/admin/products/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
    },
    remove(id: string) {
      return request<{ deleted?: boolean; softDeleted?: boolean; message?: string }>(
        `/admin/products/${id}`,
        { method: "DELETE" }
      );
    },
    duplicate(id: string) {
      return request<{ id: string; slug: string }>(`/admin/products/${id}/duplicate`, {
        method: "POST",
      });
    },
    categories() {
      return request<{ categories: { id: string; name: string }[] }>("/products", {}).then(
        () => ({ categories: [] as { id: string; name: string }[] })
      );
    },
  },

  /* ===== الطلبات ===== */
  orders: {
    list(query: {
      q?: string; status?: string; paymentStatus?: string; paymentMethod?: string;
      from?: string; to?: string; page?: number; pageSize?: number;
    }) {
      return request<{ items: AdminOrderRow[]; total: number; page: number; pageCount: number }>(
        "/admin/orders",
        { query }
      );
    },
    get(id: string) {
      return request<{ order: AdminOrder }>(`/admin/orders/${id}`);
    },
    update(id: string, body: Record<string, unknown>) {
      return request<{ success: boolean; stockChanged?: boolean }>(`/admin/orders/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
    },
  },

  /* ===== العملاء ===== */
  customers: {
    list(query: { q?: string; page?: number; pageSize?: number }) {
      return request<{ items: AdminCustomerRow[]; total: number; page: number; pageCount: number }>(
        "/admin/customers",
        { query }
      );
    },
    get(id: string) {
      return request<{
        customer: AdminCustomerRow & {
          address: string | null;
          notes: string | null;
          orders: {
            id: string; status: string; paymentStatus: string; total: number;
            createdAt: string; itemCount: number; itemsSummary: string[];
          }[];
        };
      }>(`/admin/customers/${id}`);
    },
  },

  /* ===== المخزون ===== */
  inventory: {
    overview() {
      return request<{
        rows: AdminInventoryRow[];
        totals: { products: number; totalValue: number; lowCount: number; outCount: number };
        movements: AdminMovement[];
      }>("/admin/inventory");
    },
    adjust(body: { productId: string; type: "in" | "out"; quantity: number; reason: string }) {
      return request<{ quantity: number }>("/admin/inventory/adjust", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    movements(query: { type?: string; productId?: string; page?: number; pageSize?: number }) {
      return request<{ items: AdminMovement[]; total: number; page: number; pageCount: number }>(
        "/admin/movements",
        { query }
      );
    },
  },

  /* ===== العروض ===== */
  promotions: {
    list() {
      return request<{ items: AdminPromotion[] }>("/admin/promotions");
    },
    create(body: Record<string, unknown>) {
      return request<{ id: string }>("/admin/promotions", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    update(id: string, body: Record<string, unknown>) {
      return request<{ success: boolean }>(`/admin/promotions/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
    },
    remove(id: string) {
      return request<{ deleted: boolean }>(`/admin/promotions/${id}`, { method: "DELETE" });
    },
  },

  /* ===== الإعدادات ===== */
  settings: {
    get() {
      return request<{ settings: Record<string, Record<string, unknown>> }>("/admin/settings");
    },
    save(body: Record<string, unknown>) {
      return request<{ success: boolean }>("/admin/settings", {
        method: "PUT",
        body: JSON.stringify(body),
      });
    },
  },

  /* ===== الإشعارات ===== */
  notifications: {
    list() {
      return request<{ items: AdminNotification[]; unreadCount: number }>("/admin/notifications");
    },
    markRead(body: { id?: string; all?: boolean }) {
      return request<{ success: boolean }>("/admin/notifications/read", {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
  },
};
