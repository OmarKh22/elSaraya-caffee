"use client";

import { create } from "zustand";
import { adminApi, getAdminToken, setAdminToken } from "./api";
import type { AdminRole } from "./types";
import { rolePermissions } from "@/lib/auth-roles";

export interface AdminSessionUser {
  id: string;
  username: string;
  name: string;
  role: AdminRole;
  roleLabel: string;
}

interface AdminAuthState {
  user: AdminSessionUser | null;
  /** قيد التحقق من الجلسة عند فتح اللوحة */
  initializing: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  restore: () => Promise<void>;
  can: (permission: string) => boolean;
}

/** جلسة لوحة التحكم — الرمز مخزن في الجلسة ويُتحقق منه على الخادم في كل طلب */
export const useAdminAuth = create<AdminAuthState>((set, get) => ({
  user: null,
  initializing: true,

  login: async (username, password) => {
    const data = await adminApi.auth.login(username, password);
    set({ user: data.user });
  },

  logout: async () => {
    await adminApi.auth.logout();
    set({ user: null });
  },

  restore: async () => {
    if (!getAdminToken()) {
      set({ initializing: false });
      return;
    }
    try {
      const user = await adminApi.auth.me();
      set({ user, initializing: false });
    } catch {
      setAdminToken(null);
      set({ user: null, initializing: false });
    }
  },

  can: (permission) => {
    const user = get().user;
    if (!user) return false;
    const perms = rolePermissions[user.role] ?? [];
    return perms.includes("*") || perms.includes(permission);
  },
}));
