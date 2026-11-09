"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  ChevronLeft,
  Minus,
  Package,
  PackageX,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { categoryName } from "@/data/categories";
import type { GrindType, Product, WeightOption } from "@/lib/types";
import { useCatalogStore } from "@/store/catalog";
import {
  formatEGP,
  formatNumber,
  getVariantPrice,
  grindOptions,
  weightLabel,
  weightOptions,
} from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { navigate } from "@/hooks/useHashRoute";
import { SmartImage } from "@/components/common/SmartImage";
import { ProductCard } from "@/components/products/ProductCard";
import { Ornament } from "@/components/common/Ornament";
import { cn } from "@/lib/utils";

export function ProductDetailsView({ id }: { id: string }) {
  const allProducts = useCatalogStore((s) => s.products);
  const product = allProducts.find((p) => p.id === id);
  const addItem = useCartStore((s) => s.addItem);

  const [weight, setWeight] = useState<WeightOption>(250);
  const [grind, setGrind] = useState<GrindType>("fine");
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const related = useMemo(
    () =>
      product
        ? allProducts
            .filter((p) => p.id !== product.id)
            .sort((a, b) =>
              (a.category === product.category ? 0 : 1) - (b.category === product.category ? 0 : 1) ||
              b.popularity - a.popularity
            )
            .slice(0, 4)
        : [],
    [product, allProducts]
  );

  if (!product) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 bg-brand-ivory px-4 pt-24 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-brand-royal/8 text-brand-royal">
          <PackageX className="size-9" strokeWidth={1.3} />
        </span>
        <h1 className="font-display text-3xl font-bold text-brand-midnight">
          المنتج غير موجود
        </h1>
        <p className="text-sm text-brand-midnight/60">
          يمكن الرابط قديم أو المنتج اتشال من القائمة.
        </p>
        <button
          onClick={() => navigate({ page: "products" })}
          className="rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-7 py-3 text-sm font-bold text-brand-midnight shadow-gold"
        >
          تصفح المنتجات
        </button>
      </div>
    );
  }

  const unitPrice = getVariantPrice(product, weight);
  const totalPrice = unitPrice * qty;
  const discount = product.oldPrice && weight === 250
    ? Math.round(((product.oldPrice - product.basePrice) / product.oldPrice) * 100)
    : 0;

  const addToCart = (silent = false) => {
    addItem(
      product,
      product.type === "coffee" ? { weight, grind, qty } : { qty }
    );
    if (!silent) {
      toast.success("تمت الإضافة إلى السلة", {
        description:
          product.type === "coffee"
            ? `${product.name} — ${weightLabel(weight)} · ${grindOptions.find((g) => g.id === grind)?.label}`
            : product.name,
      });
    }
  };

  return (
    <div className="bg-brand-ivory">
      {/* مسار التنقل */}
      <nav
        aria-label="مسار التنقل"
        className="mx-auto flex max-w-7xl flex-wrap items-center gap-1.5 px-4 pb-2 pt-28 text-xs text-brand-midnight/55 sm:px-6 lg:px-8"
      >
        <button onClick={() => navigate({ page: "home" })} className="transition-colors hover:text-brand-royal">
          الرئيسية
        </button>
        <ChevronLeft className="size-3.5" aria-hidden="true" />
        <button onClick={() => navigate({ page: "products" })} className="transition-colors hover:text-brand-royal">
          منتجاتنا
        </button>
        <ChevronLeft className="size-3.5" aria-hidden="true" />
        <button
          onClick={() => navigate({ page: "products", category: product.category })}
          className="transition-colors hover:text-brand-royal"
        >
          {categoryName[product.category]}
        </button>
        <ChevronLeft className="size-3.5" aria-hidden="true" />
        <span className="font-bold text-brand-royal">{product.name}</span>
      </nav>

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* معرض الصور */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4"
          >
            <div className="gold-frame relative aspect-[5/4] overflow-hidden rounded-3xl shadow-luxe">
              <SmartImage
                key={activeImage}
                src={product.gallery[activeImage] ?? product.image}
                alt={product.name}
                eager
                wrapperClassName="h-full w-full"
                className="h-full w-full object-cover"
              />
              {product.bestSeller && (
                <span className="absolute right-4 top-4 z-10 rounded-full bg-brand-gold px-4 py-1.5 text-xs font-bold text-brand-midnight shadow-gold">
                  الأكثر طلباً
                </span>
              )}
              {discount > 0 && (
                <span className="absolute left-4 top-4 z-10 rounded-full bg-[#b3413b] px-4 py-1.5 text-xs font-bold text-brand-softwhite">
                  خصم <span className="num">{formatNumber(discount)}٪</span>
                </span>
              )}
            </div>

            {product.gallery.length > 1 && (
              <div className="flex gap-3" role="tablist" aria-label="صور المنتج">
                {product.gallery.map((img, i) => (
                  <button
                    key={img + i}
                    role="tab"
                    aria-selected={i === activeImage}
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      "relative aspect-[5/4] w-24 overflow-hidden rounded-xl border-2 transition-all sm:w-28",
                      i === activeImage
                        ? "border-brand-gold shadow-gold"
                        : "border-transparent opacity-60 hover:opacity-100"
                    )}
                  >
                    <SmartImage
                      src={img}
                      alt={`${product.name} — صورة ${formatNumber(i + 1)}`}
                      wrapperClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* تفاصيل المنتج */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5"
          >
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-brand-royal/20 bg-brand-royal/5 px-3.5 py-1 text-xs font-bold text-brand-royal">
                {categoryName[product.category]}
              </span>
              {product.roastLevel && (
                <span className="rounded-full border border-brand-darkgold/30 bg-brand-gold/10 px-3.5 py-1 text-xs font-bold text-brand-darkgold">
                  تحميص {product.roastLevel}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold text-brand-midnight lg:text-4xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5" aria-label={`التقييم ${product.rating} من 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "size-4.5",
                      i < Math.round(product.rating)
                        ? "fill-brand-gold text-brand-gold"
                        : "text-brand-royal/20"
                    )}
                  />
                ))}
                <span className="num ms-1 text-sm font-bold text-brand-midnight">
                  {product.rating.toLocaleString("ar-EG")}
                </span>
              </span>
              <span className="text-xs text-brand-midnight/55">
                (<span className="num">{formatNumber(product.reviewsCount)}</span> تقييم)
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold",
                  product.inStock
                    ? "bg-emerald-600/10 text-emerald-700"
                    : "bg-[#b3413b]/10 text-[#b3413b]"
                )}
              >
                <span className={cn("size-1.5 rounded-full", product.inStock ? "bg-emerald-600" : "bg-[#b3413b]")} />
                {product.inStock ? "متوفر — جاهز للطلب" : "غير متوفر حالياً"}
              </span>
            </div>

            <p className="text-sm leading-loose text-brand-midnight/75 sm:text-base">
              {product.description}
            </p>

            {/* السمات */}
            <div className="flex flex-wrap gap-2">
              {product.notes.map((note) => (
                <span
                  key={note}
                  className="rounded-lg border border-brand-gold/40 bg-brand-gold/8 px-3 py-1.5 text-xs font-semibold text-brand-darkgold"
                >
                  {note}
                </span>
              ))}
            </div>

            {/* اختيار الوزن */}
            {product.type === "coffee" && (
              <div>
                <h3 className="mb-2.5 text-sm font-extrabold text-brand-midnight">
                  اختر الوزن:
                </h3>
                <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="اختيار الوزن">
                  {weightOptions.map((w) => (
                    <button
                      key={w}
                      role="radio"
                      aria-checked={weight === w}
                      onClick={() => setWeight(w)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-xl border-2 px-3 py-3 transition-all duration-300",
                        weight === w
                          ? "border-brand-gold bg-gradient-to-b from-brand-gold/15 to-transparent shadow-gold"
                          : "border-brand-royal/15 bg-brand-softwhite hover:border-brand-gold/50"
                      )}
                    >
                      <span className="text-sm font-extrabold text-brand-midnight">
                        {weightLabel(w)}
                      </span>
                      <span className="num text-xs font-bold text-brand-royal">
                        {formatEGP(getVariantPrice(product, w))}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* اختيار الطحن */}
            {product.type === "coffee" && (
              <div>
                <h3 className="mb-2.5 text-sm font-extrabold text-brand-midnight">
                  نوع الطحن:
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" role="radiogroup" aria-label="نوع الطحن">
                  {grindOptions.map((g) => (
                    <button
                      key={g.id}
                      role="radio"
                      aria-checked={grind === g.id}
                      onClick={() => setGrind(g.id)}
                      title={g.hint}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-3 transition-all duration-300",
                        grind === g.id
                          ? "border-brand-gold bg-gradient-to-b from-brand-gold/15 to-transparent shadow-gold"
                          : "border-brand-royal/15 bg-brand-softwhite hover:border-brand-gold/50"
                      )}
                    >
                      <span className="text-sm font-extrabold text-brand-midnight">{g.label}</span>
                      <span className="text-[10px] leading-tight text-brand-midnight/50">{g.hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* السعر والكمية والإضافة */}
            <div className="rounded-2xl border border-brand-royal/12 bg-brand-softwhite p-5 shadow-[0_10px_30px_-16px_rgb(23_31_80/0.3)]">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="flex items-baseline gap-2.5">
                    <span className="num text-3xl font-extrabold text-brand-royal">
                      {formatEGP(totalPrice)}
                    </span>
                    {product.oldPrice && weight === 250 && (
                      <span className="num text-sm text-brand-midnight/40 line-through">
                        {formatEGP((product.oldPrice / product.basePrice) * totalPrice)}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-[11px] text-brand-midnight/55">
                    {product.type === "coffee"
                      ? `${weightLabel(weight)} · ${grindOptions.find((g) => g.id === grind)?.label} — الإجمالي`
                    : "سعر القطعة الواحدة"}
                  </p>
                </div>

                {/* الكمية */}
                <div className="flex items-center gap-1 rounded-xl border border-brand-royal/20 p-1">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                    aria-label="تقليل الكمية"
                    className="grid size-9 place-items-center rounded-lg text-brand-midnight transition-colors hover:bg-brand-royal/8 disabled:opacity-30"
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="num w-10 text-center text-lg font-extrabold text-brand-midnight">
                    {formatNumber(qty)}
                  </span>
                  <button
                    onClick={() => setQty((q) => Math.min(20, q + 1))}
                    aria-label="زيادة الكمية"
                    className="grid size-9 place-items-center rounded-lg text-brand-midnight transition-colors hover:bg-brand-royal/8"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => addToCart()}
                  disabled={!product.inStock}
                  className="flex flex-1 items-center justify-center gap-2.5 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold py-4 text-base font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                >
                  <ShoppingBag className="size-5" strokeWidth={2} />
                  {product.inStock ? "أضف إلى السلة" : "غير متوفر حالياً"}
                </button>
                <button
                  onClick={() => {
                    addToCart(true);
                    navigate({ page: "checkout" });
                  }}
                  disabled={!product.inStock}
                  className="flex-1 rounded-xl border-2 border-brand-royal py-4 text-base font-extrabold text-brand-royal transition-all hover:border-brand-gold hover:bg-brand-gold/10 hover:text-brand-darkgold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  اطلب الآن
                </button>
              </div>
            </div>

            {/* ضمانات */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, label: "توصيل لكل المحافظات" },
                { icon: ShieldCheck, label: "الدفع عند الاستلام" },
                { icon: BadgeCheck, label: "تغليف يحفظ الطزاجة" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex flex-col items-center gap-2 rounded-xl border border-brand-royal/10 bg-brand-softwhite px-2 py-3.5 text-center"
                >
                  <Icon className="size-5 text-brand-darkgold" strokeWidth={1.7} />
                  <span className="text-[10.5px] font-bold leading-tight text-brand-midnight/70">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* منتجات ذات صلة */}
        {related.length > 0 && (
          <section className="mt-20">
            <div className="flex flex-col items-center gap-3 text-center">
              <h2 className="font-display text-2xl font-bold text-brand-midnight sm:text-3xl">
                هيعجبك كمان
              </h2>
              <Ornament tone="royal" width={190} />
              <p className="text-sm text-brand-midnight/60">
                اختيارات من نفس العيلة — بن السرايا دايماً عندها البديل الأحلى.
              </p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
