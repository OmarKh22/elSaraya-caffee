"use client";

import { motion } from "framer-motion";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/types";
import { categoryName } from "@/data/categories";
import { formatEGP, formatNumber } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { navigate } from "@/hooks/useHashRoute";
import { SmartImage } from "@/components/common/SmartImage";

/** بطاقة منتج فاخرة — تُستخدم في الرئيسية وصفحة المنتجات */
export function ProductCard({ product }: { product: Product }) {
  const addItem = useCartStore((s) => s.addItem);

  const openDetails = () => navigate({ page: "product", id: product.id });

  const quickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addItem(product, product.type === "coffee" ? { weight: 250, grind: "fine" } : {});
    toast.success("تمت الإضافة إلى السلة", {
      description: `${product.name}${product.type === "coffee" ? " — ٢٥٠ جرام" : ""}`,
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      onClick={openDetails}
      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-brand-royal/12 bg-brand-softwhite shadow-[0_6px_24px_-10px_rgb(23_31 80/0.25)] transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-gold/60 hover:shadow-luxe"
    >
      {/* الصورة */}
      <div className="relative aspect-[5/4] overflow-hidden">
        <SmartImage
          src={product.image}
          alt={product.name}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.07]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-midnight/55 via-transparent to-transparent opacity-70 transition-opacity group-hover:opacity-90"
          aria-hidden="true"
        />

        {/* شارات */}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          {!product.inStock && (
            <span className="rounded-full bg-[#b3413b] px-3 py-1 text-[11px] font-bold text-brand-softwhite">
              نفدت الكمية
            </span>
          )}
          {product.bestSeller && (
            <span className="rounded-full bg-brand-gold px-3 py-1 text-[11px] font-bold text-brand-midnight shadow-gold">
              الأكثر طلباً
            </span>
          )}
          {product.isNew && (
            <span className="rounded-full bg-brand-royal px-3 py-1 text-[11px] font-bold text-brand-ivory">
              جديد
            </span>
          )}
          {product.oldPrice && (
            <span className="rounded-full bg-[#b3413b] px-3 py-1 text-[11px] font-bold text-brand-softwhite">
              خصم
            </span>
          )}
        </div>

        {/* القسم */}
        <span className="absolute bottom-3 right-3 rounded-lg bg-brand-midnight/75 px-2.5 py-1 text-[11px] font-semibold text-brand-gold backdrop-blur">
          {categoryName[product.category]}
        </span>

        {/* إضافة سريعة */}
        <button
          onClick={quickAdd}
          disabled={!product.inStock}
          aria-label={`أضف ${product.name} إلى السلة`}
          className="absolute bottom-3 left-3 grid size-10 translate-y-2 place-items-center rounded-xl bg-brand-gold text-brand-midnight opacity-0 shadow-gold transition-all duration-300 hover:bg-brand-darkgold hover:text-brand-softwhite focus-visible:opacity-100 focus-visible:translate-y-0 group-hover:translate-y-0 group-hover:opacity-100 disabled:cursor-not-allowed disabled:bg-brand-midnight/60 disabled:text-brand-ivory/40 disabled:shadow-none"
        >
          <Plus className="size-5" strokeWidth={2.2} />
        </button>
      </div>

      {/* التفاصيل */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-bold text-brand-midnight transition-colors group-hover:text-brand-royal">
            {product.name}
          </h3>
          <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-darkgold">
            <Star className="size-3.5 fill-brand-gold text-brand-gold" />
            <span className="num">{product.rating.toLocaleString("ar-EG")}</span>
          </span>
        </div>

        <p className="line-clamp-2 min-h-10 text-[13px] leading-relaxed text-brand-midnight/65">
          {product.shortDescription}
        </p>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-brand-royal/10 pt-3">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="num text-lg font-extrabold text-brand-royal">
                {formatEGP(product.basePrice)}
              </span>
              {product.oldPrice && (
                <span className="num text-xs text-brand-midnight/40 line-through">
                  {formatEGP(product.oldPrice)}
                </span>
              )}
            </p>
            <p className="mt-0.5 text-[11px] text-brand-midnight/55">
              {product.type === "coffee" ? "السعر لـ ٢٥٠ جرام" : "قطعة واحدة"}
              {" · "}
              <span className="num">{formatNumber(product.reviewsCount)}</span> تقييم
            </p>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              openDetails();
            }}
            className="rounded-lg border border-brand-royal/25 px-3 py-1.5 text-xs font-bold text-brand-royal transition-all hover:border-brand-gold hover:bg-brand-gold/10 hover:text-brand-darkgold"
          >
            التفاصيل
          </button>
        </div>
      </div>
    </motion.article>
  );
}
