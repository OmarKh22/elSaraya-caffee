/** الأدوار والصلاحيات — وحدة مشتركة آمنة للعميل والخادم */

export type Role = "owner" | "manager" | "orders" | "inventory";

export const roleLabels: Record<Role, string> = {
  owner: "مالك المتجر",
  manager: "مدير",
  orders: "مسؤول الطلبات",
  inventory: "مسؤول المخزون",
};

/** خريطة الصلاحيات — تُفرض على الخادم في كل نقطة نهاية وتُستخدم لإخفاء العناصر في الواجهة */
export const rolePermissions: Record<Role, string[]> = {
  owner: ["*"],
  manager: [
    "products:read", "products:write",
    "orders:read", "orders:write",
    "inventory:read", "inventory:write",
    "customers:read",
    "promotions:read", "promotions:write",
    "reports:read", "stats:read", "notifications:read",
  ],
  orders: ["orders:read", "orders:write", "customers:read", "stats:read", "notifications:read"],
  inventory: ["products:read", "products:write", "inventory:read", "inventory:write", "notifications:read"],
};

export function roleCan(role: string, permission: string): boolean {
  const perms = rolePermissions[role as Role] ?? [];
  return perms.includes("*") || perms.includes(permission);
}
