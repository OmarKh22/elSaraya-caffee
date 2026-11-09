"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { toast } from "sonner";
import type { GrindType, ResolvedCartItem, WeightOption } from "@/lib/types";
import { formatEGP, formatNumber, grindOptions, weightLabel, weightOptions } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { resolveCart } from "@/lib/cart";
import { navigate } from "@/hooks/useHashRoute";
import { SmartImage } from "@/components/common/SmartImage";
import { Ornament } from "@/components/common/Ornament";

export function CartView() {
  const items = useCartStore((s) => s.items);
  const store = useCartStore();
  const resolvedItems = resolveCart(items);

  const subtotal = resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0);

  return (
    <div className="min-h-screen bg-brand-ivory">
      <section className="relative overflow-hidden bg-brand-midnight pb-14 pt-32 lg:pt-36">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05] pattern-arabesque-dark"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 text-center sm:px-6 lg:px-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-bold text-brand-softwhite lg:text-5xl"
          >
            سلة المشتريات
          </motion.h1>
          <p className="text-sm text-brand-ivory/65">
            راجع طلبك وعدّله على كيفك — وبعدها خطوة واحدة وبيوصلك على الباب.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {resolvedItems.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            {/* عناصر السلة */}
            <motion.ul layout className="flex flex-col gap-4">
              {resolvedItems.map((item) => (
                <CartRow key={item.key} item={item} store={store} />
              ))}
            </motion.ul>

            {/* الملخص */}
            <motion.aside
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="h-fit rounded-3xl border border-brand-royal/12 bg-brand-softwhite p-6 shadow-luxe lg:sticky lg:top-28"
            >
              <h2 className="font-display text-xl font-bold text-brand-midnight">
                ملخص الطلب
              </h2>
              <Ornament tone="royal" width={150} className="mt-3 !justify-start" />

              <dl className="mt-5 flex flex-col gap-3.5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-brand-midnight/65">عدد الأصناف</dt>
                  <dd className="num font-extrabold text-brand-midnight">
                    {formatNumber(resolvedItems.length)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-brand-midnight/65">إجمالي المنتجات</dt>
                  <dd className="num font-extrabold text-brand-midnight">
                    {formatEGP(subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-brand-midnight/65">رسوم التوصيل</dt>
                  <dd className="flex items-center gap-1.5 font-bold text-brand-darkgold">
                    <Truck className="size-4" />
                    تُحدد بالمحافظة
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-dashed border-brand-royal/25 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-base font-extrabold text-brand-midnight">
                    الإجمالي المبدئي
                  </span>
                  <span className="num text-xl font-extrabold text-brand-royal">
                    {formatEGP(subtotal)}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-brand-midnight/50">
                  * تُضاف رسوم التوصيل في خطوة إتمام الطلب حسب المحافظة.
                </p>
              </div>

              <button
                onClick={() => navigate({ page: "checkout" })}
                className="group mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold py-4 text-base font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 hover:shadow-xl"
              >
                إتمام الطلب
                <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-1" />
              </button>

              <button
                onClick={() => navigate({ page: "products" })}
                className="mt-3 w-full rounded-xl border-2 border-brand-royal/20 py-3 text-sm font-bold text-brand-royal transition-all hover:border-brand-gold hover:text-brand-darkgold"
              >
                أضف المزيد من القهوة
              </button>
            </motion.aside>
          </div>
        )}
      </section>
    </div>
  );
}

function CartRow({
  item,
  store,
}: {
  item: ResolvedCartItem;
  store: ReturnType<typeof useCartStore.getState>;
}) {
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40 }}
      className="flex flex-col gap-4 rounded-2xl border border-brand-royal/12 bg-brand-softwhite p-4 shadow-[0_8px_26px_-14px_rgb(23_31_80/0.28)] sm:flex-row sm:items-center sm:p-5"
    >
      {/* الصورة */}
      <button
        onClick={() => navigate({ page: "product", id: item.product.id })}
        className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-28"
        aria-label={`عرض ${item.product.name}`}
      >
        <SmartImage
          src={item.product.image}
          alt={item.product.name}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
        />
      </button>

      {/* التفاصيل */}
      <div className="flex flex-1 flex-col gap-2.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <button
              onClick={() => navigate({ page: "product", id: item.product.id })}
              className="text-start font-display text-lg font-bold text-brand-midnight transition-colors hover:text-brand-royal"
            >
              {item.product.name}
            </button>
            {item.product.type === "coffee" ? (
              <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-brand-midnight/60">
                <span className="num">{formatEGP(item.unitPrice)}</span>
                <span>· {item.weight ? weightLabel(item.weight) : "—"}</span>
              </p>
            ) : (
              <p className="mt-1 text-xs text-brand-midnight/60">قطعة واحدة</p>
            )}
          </div>
          <button
            onClick={() => {
              store.removeItem(item.key);
              toast.success("تم حذف المنتج من السلة");
            }}
            aria-label={`حذف ${item.product.name} من السلة`}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-brand-midnight/40 transition-colors hover:bg-[#b3413b]/10 hover:text-[#b3413b]"
          >
            <Trash2 className="size-4.5" />
          </button>
        </div>

        {/* تعديل الوزن والطحن */}
        {item.product.type === "coffee" && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-midnight/60">
              الوزن:
              <select
                value={item.weight}
                onChange={(e) =>
                  store.updateVariant(item.key, {
                    weight: Number(e.target.value) as WeightOption,
                  })
                }
                aria-label="تعديل الوزن"
                className="cursor-pointer rounded-lg border border-brand-royal/20 bg-brand-softwhite px-2 py-1 text-[11px] font-bold text-brand-royal focus-visible:outline-none"
              >
                {weightOptions.map((w) => (
                  <option key={w} value={w}>
                    {weightLabel(w)}
                  </option>
                ))}
              </select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-brand-midnight/60">
              الطحن:
              <select
                value={item.grind}
                onChange={(e) =>
                  store.updateVariant(item.key, {
                    grind: e.target.value as GrindType,
                  })
                }
                aria-label="تعديل نوع الطحن"
                className="cursor-pointer rounded-lg border border-brand-royal/20 bg-brand-softwhite px-2 py-1 text-[11px] font-bold text-brand-royal focus-visible:outline-none"
              >
                {grindOptions.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* الكمية والإجمالي */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1 rounded-xl border border-brand-royal/20 p-0.5">
            <button
              onClick={() => store.updateQty(item.key, item.qty - 1)}
              aria-label="تقليل الكمية"
              className="grid size-8 place-items-center rounded-lg text-brand-midnight transition-colors hover:bg-brand-royal/8"
            >
              <Minus className="size-3.5" />
            </button>
            <span className="num w-8 text-center text-sm font-extrabold text-brand-midnight">
              {formatNumber(item.qty)}
            </span>
            <button
              onClick={() => store.updateQty(item.key, item.qty + 1)}
              aria-label="زيادة الكمية"
              className="grid size-8 place-items-center rounded-lg text-brand-midnight transition-colors hover:bg-brand-royal/8"
            >
              <Plus className="size-3.5" />
            </button>
          </div>
          <p className="num text-lg font-extrabold text-brand-royal">
            {formatEGP(item.lineTotal)}
          </p>
        </div>
      </div>
    </motion.li>
  );
}

function EmptyCart() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex max-w-md flex-col items-center gap-6 rounded-3xl border border-dashed border-brand-royal/25 bg-brand-softwhite px-8 py-20 text-center"
    >
      <span className="relative grid size-24 place-items-center rounded-full bg-brand-royal/8 text-brand-royal">
        <ShoppingBag className="size-10" strokeWidth={1.2} />
        <span className="absolute inset-0 animate-pulse-soft rounded-full border border-brand-gold/30" />
      </span>
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-2xl font-bold text-brand-midnight">
          سلتك لسه فاضية
        </h2>
        <p className="text-sm leading-relaxed text-brand-midnight/60">
          السلة مستنية أول فنجان — اختار قهوتك المفضلة وابدأ الحكاية.
        </p>
      </div>
      <button
        onClick={() => navigate({ page: "products" })}
        className="rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-8 py-3.5 text-sm font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 hover:shadow-xl"
      >
        تصفح المنتجات
      </button>
    </motion.div>
  );
}
