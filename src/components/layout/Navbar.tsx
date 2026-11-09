"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { useCartStore } from "@/store/cart";
import { cartCount } from "@/lib/cart";
import { navigate, useHashRoute } from "@/hooks/useHashRoute";
import { cn } from "@/lib/utils";

const links = [
  { label: "الرئيسية", page: "home" as const, section: null },
  { label: "منتجاتنا", page: "products" as const, section: null },
  { label: "حكايتنا", page: "home" as const, section: "story" },
  { label: "تواصل معنا", page: "home" as const, section: "contact" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const route = useHashRoute();
  const items = useCartStore((s) => s.items);
  const count = cartCount(items);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goTo = (page: "home" | "products", section: string | null) => {
    setMenuOpen(false);
    if (section && route.page === "home") {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
    } else if (section) {
      navigate({ page: "home" });
      setTimeout(() => {
        document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
      }, 180);
    } else {
      navigate({ page });
    }
  };

  const isActive = (page: string, section: string | null) =>
    !section && route.page === page;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled
            ? "border-b border-brand-gold/25 bg-brand-midnight/92 shadow-luxe backdrop-blur-xl"
            : "border-b border-transparent bg-gradient-to-b from-brand-midnight/85 to-transparent"
        )}
      >
        <nav
          className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
          aria-label="التنقل الرئيسي"
        >
          <button
            onClick={() => goTo("home", null)}
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-brand-gold"
            aria-label="بن السرايا — العودة للرئيسية"
          >
            <Logo size={46} priority />
          </button>

          {/* روابط سطح المكتب */}
          <ul className="hidden items-center gap-1 lg:flex">
            {links.map((link) => (
              <li key={link.label}>
                <button
                  onClick={() => goTo(link.page, link.section)}
                  className={cn(
                    "group relative px-4 py-2 text-sm font-semibold transition-colors",
                    isActive(link.page, link.section)
                      ? "text-brand-gold"
                      : "text-brand-ivory/85 hover:text-brand-gold"
                  )}
                >
                  {link.label}
                  <span
                    className={cn(
                      "absolute inset-x-4 -bottom-0.5 h-px origin-center bg-brand-gold transition-transform duration-300",
                      isActive(link.page, link.section)
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            {/* سلة المشتريات */}
            <button
              onClick={() => {
                setMenuOpen(false);
                navigate({ page: "cart" });
              }}
              className="relative grid size-11 place-items-center rounded-xl border border-brand-gold/35 bg-brand-royal/25 text-brand-ivory transition-all hover:border-brand-gold hover:bg-brand-royal/45 hover:shadow-gold focus-visible:outline-2 focus-visible:outline-brand-gold"
              aria-label={`سلة المشتريات — ${count} منتج`}
            >
              <ShoppingBag className="size-5" strokeWidth={1.7} />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    className="absolute -top-1.5 -left-1.5 grid min-w-5 place-items-center rounded-full bg-brand-gold px-1 py-0.5 text-[11px] font-bold text-brand-midnight shadow-gold"
                  >
                    <span className="num">{count.toLocaleString("ar-EG")}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* اطلب الآن */}
            <button
              onClick={() => navigate({ page: "products" })}
              className="hidden rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-5 py-2.5 text-sm font-bold text-brand-midnight shadow-gold transition-all hover:brightness-110 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-brand-gold sm:block"
            >
              اطلب الآن
            </button>

            {/* زر القائمة للموبايل */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="grid size-11 place-items-center rounded-xl border border-brand-gold/35 bg-brand-royal/25 text-brand-ivory transition-colors hover:border-brand-gold lg:hidden"
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* قائمة الموبايل */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="fixed inset-x-0 top-[72px] z-40 border-b border-brand-gold/25 bg-brand-midnight/97 backdrop-blur-xl lg:hidden"
          >
            <ul className="mx-auto flex max-w-7xl flex-col px-4 py-4 sm:px-6">
              {links.map((link, i) => (
                <motion.li
                  key={link.label}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                >
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      goTo(link.page, link.section);
                    }}
                    className={cn(
                      "w-full border-b border-brand-gold/10 py-4 text-start text-base font-semibold transition-colors",
                      isActive(link.page, link.section)
                        ? "text-brand-gold"
                        : "text-brand-ivory/90 hover:text-brand-gold"
                    )}
                  >
                    {link.label}
                  </button>
                </motion.li>
              ))}
              <motion.li
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.24 }}
                className="pt-4"
              >
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate({ page: "products" });
                  }}
                  className="w-full rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold py-3.5 text-base font-bold text-brand-midnight shadow-gold"
                >
                  اطلب الآن
                </button>
              </motion.li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
