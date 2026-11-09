"use client";

import { AnimatePresence, motion } from "framer-motion";
import { products } from "@/data/products";
import { ProductCard } from "@/components/products/ProductCard";
import { SectionHeading } from "@/components/common/SectionHeading";
import { navigate } from "@/hooks/useHashRoute";

/** الأكثر طلباً — عرض المنتجات الأعلى شعبية */
export function BestSellers() {
  const best = [...products]
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  return (
    <section className="relative bg-brand-ivory py-20 lg:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035] pattern-arabesque-light"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="اختيار العملاء"
          title="الأكثر طلباً"
          description="المنتجات اللي عملاءنا بيرجعوا يطلبوها تاني وتاني — جرّبها واعرف السبب."
          tone="light"
        />

        <motion.div layout className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {best.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-12 flex justify-center">
          <button
            onClick={() => navigate({ page: "products" })}
            className="group relative overflow-hidden rounded-xl border-2 border-brand-royal px-8 py-3.5 text-sm font-bold text-brand-royal transition-all hover:border-brand-gold hover:text-brand-darkgold focus-visible:outline-2 focus-visible:outline-brand-gold sm:text-base"
          >
            <span className="relative z-10">شاهد كل المنتجات</span>
            <span className="absolute inset-0 -translate-x-full bg-brand-gold/15 transition-transform duration-500 group-hover:translate-x-0" />
          </button>
        </div>
      </div>
    </section>
  );
}
