"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  Boxes,
  ChevronLeft,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShieldAlert,
  ShoppingCart,
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHashRoute, navigate } from "@/hooks/useHashRoute";
import { useAdminAuth } from "./store";
import { adminApi } from "./api";
import { Logo } from "@/components/common/Logo";
import { cn } from "@/lib/utils";
import type { Route } from "@/lib/types";

import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProductsPage } from "./pages/ProductsPage";
import { ProductFormPage } from "./pages/ProductFormPage";
import { OrdersPage } from "./pages/OrdersPage";
import { OrderDetailsPage } from "./pages/OrderDetailsPage";
import { InventoryPage } from "./pages/InventoryPage";
import { CustomersPage } from "./pages/CustomersPage";
import { CustomerDetailsPage } from "./pages/CustomerDetailsPage";
import { ReportsPage } from "./pages/ReportsPage";
import { PromotionsPage } from "./pages/PromotionsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { NotificationsPage } from "./pages/NotificationsPage";

const navItems = [
  { label: "الرئيسية", icon: LayoutDashboard, route: { page: "admin-dashboard" } as Route, permission: "stats:read" },
  { label: "الطلبات", icon: ShoppingCart, route: { page: "admin-orders" } as Route, permission: "orders:read" },
  { label: "المنتجات", icon: Package, route: { page: "admin-products" } as Route, permission: "products:read" },
  { label: "المخزون", icon: Boxes, route: { page: "admin-inventory" } as Route, permission: "inventory:read" },
  { label: "العملاء", icon: Users, route: { page: "admin-customers" } as Route, permission: "customers:read" },
  { label: "التقارير", icon: BarChart3, route: { page: "admin-reports" } as Route, permission: "reports:read" },
  { label: "الخصومات والعروض", icon: TicketPercent, route: { page: "admin-promotions" } as Route, permission: "promotions:read" },
  { label: "الإشعارات", icon: Bell, route: { page: "admin-notifications" } as Route, permission: "notifications:read" },
  { label: "الإعدادات", icon: Settings, route: { page: "admin-settings" } as Route, permission: "settings:write" },
];

function routeBase(page: string): string {
  return page.replace("admin-", "");
}

/* مزوّد بيانات TanStack Query — عميل واحد للجلسة */
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 20_000, refetchOnWindowFocus: false, retry: 1 },
    },
  });
}
let browserQueryClient: QueryClient | undefined;
const getQueryClient = () => (browserQueryClient ??= makeQueryClient());

const routePermissions: Partial<Record<string, string>> = {
  "admin-dashboard": "stats:read",
  "admin-products": "products:read",
  "admin-product-new": "products:write",
  "admin-product-edit": "products:write",
  "admin-orders": "orders:read",
  "admin-order": "orders:read",
  "admin-inventory": "inventory:read",
  "admin-customers": "customers:read",
  "admin-customer": "customers:read",
  "admin-reports": "reports:read",
  "admin-promotions": "promotions:read",
  "admin-settings": "settings:write",
  "admin-notifications": "notifications:read",
};

export function AdminApp() {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <AdminAppInner />
    </QueryClientProvider>
  );
}

function AdminAppInner() {
  const route = useHashRoute();
  const { user, initializing, restore, can } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeDrawer = useCallback(() => setMobileOpen(false), []);
  const openDrawer = useCallback(() => setMobileOpen(true), []);

  useEffect(() => {
    restore();
  }, [restore]);

  if (initializing) {
    return (
      <div className="grid min-h-screen place-items-center bg-brand-ivory">
        <div className="flex flex-col items-center gap-4">
          <Logo size={64} withWordmark={false} />
          <span className="h-1 w-40 overflow-hidden rounded-full bg-brand-royal/10">
            <span className="block h-full w-1/2 animate-[shimmer_1.2s_ease-in-out_infinite] bg-gradient-to-l from-brand-gold to-brand-darkgold" />
          </span>
          <p className="text-xs font-bold text-brand-midnight/50">جاري فتح لوحة التحكم...</p>
        </div>
      </div>
    );
  }

  /* شاشة الدخول */
  if (!user || route.page === "admin-login") {
    return <LoginPage />;
  }

  /* حماية المسارات — إضافة لفرض الصلاحيات على الخادم */
  const neededPermission = routePermissions[route.page];
  if (neededPermission && !can(neededPermission)) {
    return (
      <div className="grid min-h-screen place-items-center bg-brand-ivory px-4">
        <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-[#b3413b]/25 bg-white p-8 text-center shadow-luxe">
          <span className="grid size-16 place-items-center rounded-full bg-[#b3413b]/10 text-[#b3413b]">
            <ShieldAlert className="size-8" strokeWidth={1.6} />
          </span>
          <h1 className="font-display text-2xl font-bold text-brand-midnight">
            لا تملك صلاحية الوصول
          </h1>
          <p className="text-sm leading-relaxed text-brand-midnight/60">
            هذه الصفحة متاحة لأدوار أخرى. دورك الحالي: <strong>{user.roleLabel}</strong> —
            تواصل مع مالك المتجر إذا كنت تحتاج صلاحية إضافية.
          </p>
          <button
            onClick={() => navigate({ page: "admin-dashboard" })}
            className="rounded-xl bg-brand-royal px-6 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-brand-royal-deep"
          >
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f4f2ec]">
      <AdminSidebar route={route} can={can} mobileOpen={mobileOpen} onMobileClose={closeDrawer} />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar route={route} onMobileMenu={openDrawer} />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={route.page + ("id" in route ? route.id : "")}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22 }}
            >
              {route.page === "admin-dashboard" && <DashboardPage />}
              {route.page === "admin-products" && <ProductsPage />}
              {route.page === "admin-product-new" && <ProductFormPage mode="create" />}
              {route.page === "admin-product-edit" && (
                <ProductFormPage mode="edit" productId={route.id} />
              )}
              {route.page === "admin-orders" && <OrdersPage />}
              {route.page === "admin-order" && <OrderDetailsPage orderId={route.id} />}
              {route.page === "admin-inventory" && <InventoryPage />}
              {route.page === "admin-customers" && <CustomersPage />}
              {route.page === "admin-customer" && <CustomerDetailsPage customerId={route.id} />}
              {route.page === "admin-reports" && <ReportsPage />}
              {route.page === "admin-promotions" && <PromotionsPage />}
              {route.page === "admin-settings" && <SettingsPage />}
              {route.page === "admin-notifications" && <NotificationsPage />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

/* ==================== الشريط الجانبي ==================== */

function AdminSidebar({
  route,
  can,
  mobileOpen,
  onMobileClose,
}: {
  route: Route;
  can: (p: string) => boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAdminAuth();

  /* إغلاق قائمة الموبايل عند تغيير المسار (الدالة مستقرة عبر useCallback في الأب) */
  useEffect(() => {
    onMobileClose();
  }, [route, onMobileClose]);

  const items = navItems.filter((item) => can(item.permission));

  const content = (
    <div className="flex h-full flex-col">
      {/* الهوية */}
      <div className={cn("flex items-center gap-3 border-b border-brand-gold/15 px-4 py-5", collapsed && "lg:justify-center lg:px-2")}>
        <Logo size={44} withWordmark={!collapsed} priority />
      </div>

      {/* الروابط */}
      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="تنقل لوحة التحكم">
        {items.map((item) => {
          const active = routeBase(route.page) === routeBase(item.route.page);
          return (
            <button
              key={item.label}
              onClick={() => navigate(item.route)}
              title={collapsed ? item.label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all",
                active
                  ? "bg-gradient-to-l from-brand-gold/25 to-brand-gold/5 text-brand-gold"
                  : "text-brand-ivory/65 hover:bg-brand-royal/40 hover:text-brand-ivory",
                collapsed && "lg:justify-center lg:px-2"
              )}
            >
              {active && (
                <span className="absolute inset-y-2 right-0 w-1 rounded-full bg-brand-gold" aria-hidden="true" />
              )}
              <item.icon className="size-5 shrink-0" strokeWidth={1.7} />
              <span className={cn(collapsed && "lg:hidden")}>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* المستخدم */}
      <div className="border-t border-brand-gold/15 p-3">
        <div className={cn("flex items-center gap-3 rounded-xl bg-brand-royal/30 p-3", collapsed && "lg:justify-center")}>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-gold to-brand-darkgold font-display text-lg font-bold text-brand-midnight">
            {user?.name?.[0] ?? "؟"}
          </span>
          <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
            <p className="truncate text-sm font-extrabold text-brand-softwhite">{user?.name}</p>
            <p className="truncate text-[11px] font-semibold text-brand-gold/80">{user?.roleLabel}</p>
          </div>
          <button
            onClick={async () => {
              await logout();
              toast.success("تم تسجيل الخروج بنجاح");
              navigate({ page: "admin-login" });
            }}
            aria-label="تسجيل الخروج"
            className={cn(
              "grid size-9 shrink-0 place-items-center rounded-lg text-brand-ivory/50 transition-colors hover:bg-[#b3413b]/20 hover:text-[#ff9f99]",
              collapsed && "lg:hidden"
            )}
          >
            <LogOut className="size-4.5" />
          </button>
        </div>
        <button
          onClick={() => navigate({ page: "home" })}
          className={cn(
            "mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-gold/25 py-2 text-xs font-bold text-brand-gold/80 transition-colors hover:bg-brand-gold/10 hover:text-brand-gold",
            collapsed && "lg:px-2"
          )}
        >
          <ExternalLink className="size-3.5" />
          <span className={cn(collapsed && "lg:hidden")}>عرض الموقع</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* سطح المكتب */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 bg-brand-midnight-deep transition-all duration-300 lg:block",
          collapsed ? "w-[86px]" : "w-64"
        )}
      >
        {content}
        <button
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "توسيع القائمة" : "طي القائمة"}
          className="absolute -left-3 top-9 grid size-6 place-items-center rounded-full border border-brand-gold/40 bg-brand-midnight text-brand-gold shadow-gold transition-transform hover:scale-110"
        >
          <ChevronLeft className={cn("size-3.5 transition-transform", collapsed ? "rotate-0" : "rotate-180")} />
        </button>
      </aside>

      {/* الموبايل */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[60] bg-brand-midnight/70 backdrop-blur-sm lg:hidden"
              onClick={onMobileClose}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 right-0 z-[61] w-72 bg-brand-midnight-deep lg:hidden"
            >
              <button
                onClick={onMobileClose}
                aria-label="إغلاق القائمة"
                className="absolute left-3 top-4 grid size-9 place-items-center rounded-lg text-brand-ivory/60 hover:bg-brand-royal/40"
              >
                <X className="size-5" />
              </button>
              {content}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

/* ==================== الشريط العلوي ==================== */

function AdminTopbar({ route, onMobileMenu }: { route: Route; onMobileMenu: () => void }) {
  const queryClient = useQueryClient();
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  void route;

  const { data: notifData } = useQuery({
    queryKey: ["admin", "notifications"],
    queryFn: () => adminApi.notifications.list(),
    refetchInterval: 30000,
  });

  const { data: searchData } = useQuery({
    queryKey: ["admin", "search", search],
    queryFn: async () => {
      if (search.trim().length < 2) return null;
      const [orders, products] = await Promise.all([
        adminApi.orders.list({ q: search, pageSize: 4 }),
        adminApi.products.list({ q: search, pageSize: 4 }),
      ]);
      return { orders: orders.items, products: products.items };
    },
    enabled: search.trim().length >= 2,
  });

  useEffect(() => {
    const onClickAway = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, []);

  const unread = notifData?.unreadCount ?? 0;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-royal/10 bg-[#f4f2ec]/90 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        {/* زر قائمة الموبايل */}
        <button
          onClick={onMobileMenu}
          aria-label="القائمة"
          className="grid size-10 place-items-center rounded-xl border border-brand-royal/15 bg-white text-brand-royal lg:hidden"
        >
          <Menu className="size-5" />
        </button>

        {/* البحث الشامل */}
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-midnight/35" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
            placeholder="ابحث في الطلبات والمنتجات..."
            aria-label="بحث شامل"
            className="input-luxe w-full rounded-xl border border-brand-royal/15 bg-white py-2.5 pr-11 pl-4 text-sm text-brand-midnight placeholder:text-brand-midnight/35 focus-visible:outline-none"
          />
          {searchOpen && search.trim().length >= 2 && searchData && (
            <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-brand-royal/12 bg-white shadow-luxe">
              {searchData.orders.length === 0 && searchData.products.length === 0 ? (
                <p className="px-4 py-5 text-center text-sm text-brand-midnight/50">لا نتائج مطابقة</p>
              ) : (
                <div className="max-h-96 overflow-y-auto">
                  {searchData.orders.length > 0 && (
                    <div className="p-2">
                      <p className="px-2 pb-1 pt-2 text-[11px] font-extrabold text-brand-midnight/40">الطلبات</p>
                      {searchData.orders.map((o) => (
                        <button
                          key={o.id}
                          onClick={() => navigate({ page: "admin-order", id: o.id })}
                          className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-sm hover:bg-brand-gold/8"
                        >
                          <span className="num font-bold text-brand-royal" dir="ltr">{o.id}</span>
                          <span className="truncate text-xs text-brand-midnight/60">{o.customerName}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchData.products.length > 0 && (
                    <div className="border-t border-brand-royal/8 p-2">
                      <p className="px-2 pb-1 pt-2 text-[11px] font-extrabold text-brand-midnight/40">المنتجات</p>
                      {searchData.products.map((p) => (
                        <button
                          key={p.id}
                          onClick={() => navigate({ page: "admin-product-edit", id: p.id })}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-sm hover:bg-brand-gold/8"
                        >
                          { }
                          <img src={p.image} alt="" className="size-8 rounded-lg object-cover" />
                          <span className="truncate font-semibold text-brand-midnight">{p.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex-1" />

        {/* الإشعارات */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((v) => !v)}
            aria-label={`الإشعارات — ${unread} غير مقروء`}
            className="relative grid size-11 place-items-center rounded-xl border border-brand-royal/15 bg-white text-brand-royal transition-colors hover:border-brand-gold"
          >
            <Bell className="size-5" strokeWidth={1.7} />
            {unread > 0 && (
              <span className="num absolute -top-1.5 -left-1.5 grid min-w-5 place-items-center rounded-full bg-[#b3413b] px-1 text-[10px] font-extrabold text-white">
                {formatBadge(unread)}
              </span>
            )}
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute left-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-brand-royal/12 bg-white shadow-luxe"
              >
                <div className="flex items-center justify-between border-b border-brand-royal/8 px-4 py-3">
                  <p className="text-sm font-extrabold text-brand-midnight">الإشعارات</p>
                  {unread > 0 && (
                    <button
                      onClick={async () => {
                        await adminApi.notifications.markRead({ all: true });
                        queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
                      }}
                      className="text-xs font-bold text-brand-royal hover:text-brand-darkgold"
                    >
                      تعليم الكل كمقروء
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {(notifData?.items ?? []).slice(0, 8).map((n) => (
                    <button
                      key={n.id}
                      onClick={async () => {
                        await adminApi.notifications.markRead({ id: n.id });
                        queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
                        if (n.link) {
                          window.location.hash = n.link.replace("#", "");
                        }
                        setNotifOpen(false);
                      }}
                      className={cn(
                        "block w-full border-b border-brand-royal/5 px-4 py-3 text-start transition-colors last:border-0 hover:bg-brand-gold/6",
                        !n.read && "bg-brand-gold/8"
                      )}
                    >
                      <p className="text-sm font-bold text-brand-midnight">{n.title}</p>
                      <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-brand-midnight/60">{n.body}</p>
                    </button>
                  ))}
                  {(notifData?.items ?? []).length === 0 && (
                    <p className="px-4 py-6 text-center text-sm text-brand-midnight/50">لا إشعارات حالياً</p>
                  )}
                </div>
                <button
                  onClick={() => {
                    navigate({ page: "admin-notifications" });
                    setNotifOpen(false);
                  }}
                  className="block w-full border-t border-brand-royal/8 bg-brand-ivory/50 py-2.5 text-center text-xs font-extrabold text-brand-royal hover:bg-brand-gold/10"
                >
                  عرض كل الإشعارات
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

const formatBadge = (n: number) => (n > 9 ? "٩+" : n.toLocaleString("ar-EG"));
