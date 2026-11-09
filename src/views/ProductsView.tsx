"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { categories, categoryName } from "@/data/categories";
import type { CategoryId, Product } from "@/lib/types";
import { useCatalogStore } from "@/store/catalog";
import { ProductCard } from "@/components/products/ProductCard";
import { navigate, useHashRoute } from "@/hooks/useHashRoute";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

type SortKey = "popular" | "price-asc" | "price-desc" | "rating";

const sortLabels: Record<SortKey, string> = {
  popular: "الأكثر طلباً",
  "price-asc": "السعر: من الأقل للأعلى",
  "price-desc": "السعر: من الأعلى للأقل",
  rating: "الأعلى تقييماً",
};

export function ProductsView() {
  const route = useHashRoute();
  const routeCategory = route.page === "products" ? route.category : undefined;
  const routeQuery = route.page === "products" ? route.query : undefined;

  /* الفئة مشتقة مباشرة من الرابط — مصدر حقيقة واحد */
  const activeCategory: CategoryId | "all" = routeCategory ?? "all";

  /* الكتالوج من قاعدة البيانات — يتزامن مع لوحة التحكم */
  const products: Product[] = useCatalogStore((s) => s.products);

  /* البحث محلي، ويُهيأ من الرابط عند أول تحميل (روابط عميقة) */
  const [search, setSearch] = useState(routeQuery ?? "");
  const [sort, setSort] = useState<SortKey>("popular");
  const [inStockOnly, setInStockOnly] = useState(false);

  const selectCategory = (cat: CategoryId | "all") =>
    navigate({
      page: "products",
      category: cat === "all" ? undefined : cat,
    });

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const cat of categories) {
      map[cat.id] = products.filter((p) => p.category === cat.id).length;
    }
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim();
    const base = products.filter(
      (p) =>
        (activeCategory === "all" || p.category === activeCategory) &&
        (!inStockOnly || p.inStock) &&
        (!q ||
          p.name.includes(q) ||
          p.shortDescription.includes(q) ||
          p.notes.some((n) => n.includes(q)))
    );
    const sorted = [...base];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => a.basePrice - b.basePrice);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.basePrice - a.basePrice);
        break;
      case "rating":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        sorted.sort((a, b) => b.popularity - a.popularity);
    }
    return sorted;
  }, [products, activeCategory, inStockOnly, search, sort]);

  return (
    <div className="bg-brand-ivory">
      {/* ترويسة الصفحة */}
      <section className="relative overflow-hidden bg-brand-midnight pb-16 pt-32 lg:pb-20 lg:pt-40">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05] pattern-arabesque-dark"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -top-24 left-1/2 size-[440px] -translate-x-1/2 rounded-full bg-brand-gold/10 blur-[110px]"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center gap-4 text-center"
          >
            <p className="text-xs font-semibold tracking-[0.3em] text-brand-gold">
              متجر بن السرايا
            </p>
            <h1 className="font-display text-4xl font-bold text-brand-softwhite lg:text-5xl">
              منتجاتنا
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-brand-ivory/70 sm:text-base">
              كل أنواع البن والمستلزمات في مكان واحد — اختار، خصّص الوزن
              والطحن، وطلّب على كيفك.
            </p>
          </motion.div>
        </div>
      </section>

      {/* أدوات التصفية */}
      <section className="sticky top-[72px] z-30 border-b border-brand-royal/12 bg-brand-ivory/92 backdrop-blur-lg">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            {/* البحث */}
            <div className="relative w-full lg:max-w-xs">
              <Search
                className="pointer-events-none absolute right-3.5 top-1/2 size-4.5 -translate-y-1/2 text-brand-midnight/40"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن قهوتك المفضلة..."
                aria-label="ابحث عن منتج بالاسم"
                className="input-luxe w-full rounded-xl border border-brand-royal/20 bg-brand-softwhite py-2.5 pl-10 pr-11 text-sm text-brand-midnight placeholder:text-brand-midnight/40 focus-visible:outline-none"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="مسح البحث"
                  className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-brand-midnight/40 transition-colors hover:text-brand-royal"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* المتوفر فقط */}
              <button
                onClick={() => setInStockOnly((v) => !v)}
                aria-pressed={inStockOnly}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all",
                  inStockOnly
                    ? "border-brand-gold bg-brand-gold/15 text-brand-darkgold"
                    : "border-brand-royal/20 bg-brand-softwhite text-brand-midnight/60 hover:border-brand-royal/40"
                )}
              >
                <span
                  className={cn(
                    "inline-block size-2 rounded-full transition-colors",
                    inStockOnly ? "bg-brand-darkgold" : "bg-brand-midnight/25"
                  )}
                />
                المتوفر فقط
              </button>

              {/* الترتيب */}
              <label className="inline-flex items-center gap-2 text-xs font-bold text-brand-midnight/60">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">ترتيب حسب:</span>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  aria-label="ترتيب المنتجات"
                  className="cursor-pointer rounded-xl border border-brand-royal/20 bg-brand-softwhite px-3 py-2 text-xs font-bold text-brand-midnight transition-colors hover:border-brand-royal/40 focus-visible:outline-none"
                >
                  {Object.entries(sortLabels).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <span className="text-xs font-semibold text-brand-midnight/50">
                <span className="num">{formatNumber(filtered.length)}</span> منتج
              </span>
            </div>
          </div>

          {/* أقسام التصفية */}
          <div className="scrollbar-none -mx-4 mt-3.5 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            <CategoryChip
              active={activeCategory === "all"}
              label="الكل"
              count={counts.all}
              onClick={() => selectCategory("all")}
            />
            {categories.map((cat) => (
              <CategoryChip
                key={cat.id}
                active={activeCategory === cat.id}
                label={cat.name}
                count={counts[cat.id]}
                onClick={() => selectCategory(cat.id)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* الشبكة */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {activeCategory !== "all" && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-brand-royal/15 bg-brand-softwhite px-4 py-1.5 text-xs font-bold text-brand-royal"
          >
            تصفية: {categoryName[activeCategory]}
            <button
              onClick={() => selectCategory("all")}
              aria-label="إزالة التصفية"
              className="text-brand-midnight/40 transition-colors hover:text-brand-royal"
            >
              <X className="size-3.5" />
            </button>
          </motion.p>
        )}

        {filtered.length > 0 ? (
          <motion.div
            layout
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          /* حالة عدم وجود نتائج */
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto flex max-w-md flex-col items-center gap-5 rounded-3xl border border-dashed border-brand-royal/25 bg-brand-softwhite px-8 py-16 text-center"
          >
            <span className="grid size-20 place-items-center rounded-full bg-brand-royal/8 text-brand-royal">
              <PackageSearch className="size-9" strokeWidth={1.3} />
            </span>
            <h3 className="font-display text-2xl font-bold text-brand-midnight">
              مفيش نتائج للبحث ده
            </h3>
            <p className="text-sm leading-relaxed text-brand-midnight/60">
              جرّب كلمة تانية أو شيل التصفية — قهوتك المفضلة أكيد موجودة عندنا.
            </p>
            <button
              onClick={() => {
                setSearch("");
                selectCategory("all");
                setInStockOnly(false);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-6 py-2.5 text-sm font-bold text-brand-midnight shadow-gold transition-all hover:brightness-110"
            >
              <ChevronLeft className="size-4 rotate-180" />
              اعرض كل المنتجات
            </button>
          </motion.div>
        )}
      </section>
    </div>
  );
}

function CategoryChip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all duration-300",
        active
          ? "border-brand-gold bg-gradient-to-l from-brand-gold to-brand-darkgold text-brand-midnight shadow-gold"
          : "border-brand-royal/20 bg-brand-softwhite text-brand-midnight/65 hover:border-brand-gold/60 hover:text-brand-royal"
      )}
    >
      {label}
      <span
        className={cn(
          "num rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
          active ? "bg-brand-midnight/15 text-brand-midnight" : "bg-brand-royal/8 text-brand-royal/70"
        )}
      >
        {formatNumber(count)}
      </span>
    </button>
  );
}
