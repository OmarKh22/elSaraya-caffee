"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Logo } from "@/components/common/Logo";
import { HomeView } from "@/views/HomeView";
import { ProductsView } from "@/views/ProductsView";
import { ProductDetailsView } from "@/views/ProductDetailsView";
import { CartView } from "@/views/CartView";
import { CheckoutView } from "@/views/CheckoutView";
import { OrderSuccessView } from "@/views/OrderSuccessView";
import { useHashRoute, useScrollTopOnRoute, isAdminRoute } from "@/hooks/useHashRoute";
import { useCatalogStore } from "@/store/catalog";
import { loadSiteSettings } from "@/store/site-settings";
import { AdminApp } from "@/admin/AdminApp";

/** شاشة افتتاحية أنيقة — تظهر مرة واحدة عند أول زيارة */
function BrandSplash() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const skip = sessionStorage.getItem("saraya-splash");
    const id = setTimeout(
      () => {
        if (!skip) sessionStorage.setItem("saraya-splash", "1");
        setShow(false);
      },
      skip ? 0 : 1700
    );
    return () => clearTimeout(id);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-6 bg-brand-midnight"
          aria-hidden="true"
        >
          <div className="pointer-events-none absolute inset-0 opacity-[0.06] pattern-arabesque-dark" />
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="relative flex flex-col items-center gap-5"
          >
            <Logo size={92} withWordmark={false} priority />
            <div className="flex flex-col items-center gap-2">
              <span className="font-display text-4xl font-bold text-gold-shimmer">
                بن السرايا
              </span>
              <span className="text-xs font-medium tracking-[0.35em] text-brand-gold/80">
                من المزرعة للفنجان
              </span>
            </div>
            <div className="flex gap-2.5 pt-1">
              <span className="steam-wisp" />
              <span className="steam-wisp" style={{ animationDelay: "0.8s" }} />
              <span className="steam-wisp" style={{ animationDelay: "1.6s" }} />
            </div>
          </motion.div>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="relative h-[3px] w-44 origin-right overflow-hidden rounded-full bg-brand-gold/20"
          >
            <span className="absolute inset-0 bg-gradient-to-l from-brand-gold to-brand-darkgold" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** هيكل التطبيق — راوتر الهاش + انتقالات الصفحات */
export function App() {
  const route = useHashRoute();
  useScrollTopOnRoute(route);

  // مزامنة الكتالوج والإعدادات مع قاعدة البيانات (مرة واحدة عند الفتح)
  const catalogLoaded = useCatalogStore((s) => s.synced);
  useEffect(() => {
    if (!catalogLoaded) useCatalogStore.getState().load();
  }, [catalogLoaded]);
  useEffect(() => {
    loadSiteSettings();
  }, []);

  const routeKey =
    route.page === "product"
      ? `product:${route.id}`
      : route.page === "order"
        ? `order:${route.id}`
        : route.page;

  /* لوحة التحكم لها هيكل مستقل تماماً */
  if (isAdminRoute(route)) {
    return <AdminApp />;
  }

  return (
    <div className="flex min-h-screen flex-col bg-brand-midnight">
      <BrandSplash />
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={routeKey}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="route-fade"
          >
            {route.page === "home" && <HomeView />}
            {route.page === "products" && <ProductsView />}
            {route.page === "product" && <ProductDetailsView id={route.id} />}
            {route.page === "cart" && <CartView />}
            {route.page === "checkout" && <CheckoutView />}
            {route.page === "order" && <OrderSuccessView orderId={route.id} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
