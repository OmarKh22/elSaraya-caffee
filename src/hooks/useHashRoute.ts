"use client";

import { useCallback, useEffect, useState } from "react";
import type { CategoryId, Route } from "@/lib/types";

/** راوتر مبني على الهاش — يدعم الموقع العام ولوحة التحكم داخل مسار `/` الواحد */

export function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, "");
  const [pathPart, queryPart] = clean.split("?");
  const segments = pathPart.split("/").filter(Boolean);
  const params = new URLSearchParams(queryPart ?? "");

  if (segments.length === 0) return { page: "home" };

  // ===== لوحة التحكم =====
  if (segments[0] === "admin") {
    const sub = segments[1] ?? "dashboard";
    switch (sub) {
      case "login":
        return { page: "admin-login" };
      case "products":
        return segments[2] === "new"
          ? { page: "admin-product-new" }
          : segments[2]
            ? { page: "admin-product-edit", id: segments[2] }
            : { page: "admin-products" };
      case "orders":
        return segments[2] ? { page: "admin-order", id: segments[2] } : { page: "admin-orders" };
      case "customers":
        return segments[2] ? { page: "admin-customer", id: segments[2] } : { page: "admin-customers" };
      case "inventory":
        return { page: "admin-inventory" };
      case "reports":
        return { page: "admin-reports" };
      case "promotions":
        return { page: "admin-promotions" };
      case "settings":
        return { page: "admin-settings" };
      case "notifications":
        return { page: "admin-notifications" };
      default:
        return { page: "admin-dashboard" };
    }
  }

  // ===== الموقع العام =====
  switch (segments[0]) {
    case "products":
      return {
        page: "products",
        category: (params.get("cat") as CategoryId | null) ?? undefined,
        query: params.get("q") ?? undefined,
      };
    case "product":
      return segments[1] ? { page: "product", id: segments[1] } : { page: "home" };
    case "cart":
      return { page: "cart" };
    case "checkout":
      return { page: "checkout" };
    case "order":
      return segments[1] ? { page: "order", id: segments[1] } : { page: "home" };
    default:
      return { page: "home" };
  }
}

export const routeToHash = (route: Route): string => {
  switch (route.page) {
    case "home":
      return "#/";
    case "products": {
      const params = new URLSearchParams();
      if (route.category) params.set("cat", route.category);
      if (route.query) params.set("q", route.query);
      const q = params.toString();
      return `#/products${q ? `?${q}` : ""}`;
    }
    case "product":
      return `#/product/${route.id}`;
    case "cart":
      return "#/cart";
    case "checkout":
      return "#/checkout";
    case "order":
      return `#/order/${route.id}`;
    case "admin-login":
      return "#/admin/login";
    case "admin-dashboard":
      return "#/admin";
    case "admin-products":
      return "#/admin/products";
    case "admin-product-new":
      return "#/admin/products/new";
    case "admin-product-edit":
      return `#/admin/products/${route.id}`;
    case "admin-orders":
      return "#/admin/orders";
    case "admin-order":
      return `#/admin/orders/${route.id}`;
    case "admin-inventory":
      return "#/admin/inventory";
    case "admin-customers":
      return "#/admin/customers";
    case "admin-customer":
      return `#/admin/customers/${route.id}`;
    case "admin-reports":
      return "#/admin/reports";
    case "admin-promotions":
      return "#/admin/promotions";
    case "admin-settings":
      return "#/admin/settings";
    case "admin-notifications":
      return "#/admin/notifications";
  }
};

export function navigate(route: Route) {
  const hash = routeToHash(route);
  if (window.location.hash === hash) return;
  window.location.hash = hash;
}

export function useHashRoute(): Route {
  /* نبدأ دائماً من الرئيسية لتطابق عرض الخادم (SSR) مع أول عرض للعميل،
     ثم نزامن مع الهاش بعد التركيب — يمنع أخطاء الـ Hydration تماماً */
  const [route, setRoute] = useState<Route>({ page: "home" });

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    onChange();
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}

export const isAdminRoute = (route: Route) => route.page.startsWith("admin");

/** تمرير الصفحة للأعلى عند تغيّر المسار */
export function useScrollTopOnRoute(route: Route) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route.page, "id" in route ? route.id : "", "category" in route ? route.category : ""]);
}
