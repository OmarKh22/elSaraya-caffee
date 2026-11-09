"use client";

import { motion } from "framer-motion";
import { BadgeCheck, Banknote, CreditCard, MapPin, PackageSearch, Phone, User } from "lucide-react";
import { useOrdersStore } from "@/store/orders";
import { navigate } from "@/hooks/useHashRoute";
import { formatEGP, formatNumber } from "@/lib/format";
import { SmartImage } from "@/components/common/SmartImage";
import { Ornament } from "@/components/common/Ornament";

/** شاشة تأكيد الطلب — تجريبية، تُعرض بعد نجاح إتمام الطلب */
export function OrderSuccessView({ orderId }: { orderId: string }) {
  const order = useOrdersStore((s) => s.orders.find((o) => o.id === orderId));

  if (!order) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center gap-5 bg-brand-ivory px-4 pt-24 text-center">
        <span className="grid size-20 place-items-center rounded-full bg-brand-royal/8 text-brand-royal">
          <PackageSearch className="size-9" strokeWidth={1.3} />
        </span>
        <h1 className="font-display text-3xl font-bold text-brand-midnight">
          الطلب غير موجود
        </h1>
        <p className="text-sm text-brand-midnight/60">
          يمكن الرابط قديم — لكن قهوتنا موجودة ومستنياك دايماً.
        </p>
        <button
          onClick={() => navigate({ page: "products" })}
          className="rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-8 py-3.5 text-sm font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110"
        >
          تصفح المنتجات
        </button>
      </div>
    );
  }

  const date = new Date(order.createdAt);
  const dateLabel = new Intl.DateTimeFormat("ar-EG", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);

  return (
    <div className="min-h-screen bg-brand-ivory pb-20">
      {/* ترويسة النجاح */}
      <section className="relative overflow-hidden bg-brand-midnight pb-24 pt-32 lg:pt-36">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.05] pattern-arabesque-dark"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-1/2 top-0 size-[480px] -translate-x-1/2 rounded-full bg-brand-gold/12 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-6 px-4 text-center sm:px-6">
          {/* علامة النجاح */}
          <motion.span
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.15 }}
            className="relative grid size-24 place-items-center rounded-full bg-gradient-to-br from-brand-gold to-brand-darkgold shadow-gold"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5, type: "spring", stiffness: 300, damping: 18 }}
            >
              <BadgeCheck className="size-12 text-brand-midnight" strokeWidth={2.2} />
            </motion.span>
            <motion.span
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.7, opacity: 0 }}
              transition={{ delay: 0.7, duration: 1.1, ease: "easeOut" }}
              className="absolute inset-0 rounded-full border-2 border-brand-gold"
            />
          </motion.span>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="flex flex-col items-center gap-4"
          >
            <h1 className="font-display text-3xl font-bold leading-snug text-brand-softwhite lg:text-4xl">
              تم استلام طلبك بنجاح،
              <br />
              شكراً لاختيارك <span className="text-gold-shimmer">بن السرايا</span>
            </h1>
            <Ornament width={240} />
            <p className="text-sm leading-relaxed text-brand-ivory/70">
              هنتواصل معاك على الرقم اللي حكتبته لتأكيد الطلب — وقهوتك في السكة
              إليك.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="gold-frame flex flex-col items-center gap-1.5 rounded-2xl bg-brand-royal/25 px-8 py-5 backdrop-blur"
          >
            <span className="text-xs font-bold text-brand-gold">رقم الطلب</span>
            <span className="num font-display text-2xl font-bold tracking-wider text-brand-softwhite" dir="ltr">
              {order.id}
            </span>
            <span className="text-[11px] text-brand-ivory/55">{dateLabel}</span>
          </motion.div>
        </div>
      </section>

      {/* التفاصيل */}
      <section className="mx-auto -mt-12 max-w-3xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="overflow-hidden rounded-3xl border border-brand-royal/12 bg-brand-softwhite shadow-luxe"
        >
          {/* المنتجات */}
          <div className="border-b border-brand-royal/10 p-6 sm:p-8">
            <h2 className="font-display text-lg font-bold text-brand-midnight">
              تفاصيل المنتجات
            </h2>
            <ul className="mt-4 flex flex-col gap-3.5">
              {order.items.map((item, i) => (
                <li key={i} className="flex items-center gap-3.5">
                  <span className="relative size-16 shrink-0 overflow-hidden rounded-xl">
                    <SmartImage
                      src={item.image}
                      alt={item.name}
                      wrapperClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-brand-midnight">{item.name}</p>
                    <p className="mt-0.5 text-xs text-brand-midnight/55">
                      {item.weightLabel ?? "قطعة"}
                      {item.grindLabel ? ` · ${item.grindLabel}` : ""}
                      {" · "}
                      <span className="num">الكمية: {formatNumber(item.qty)}</span>
                    </p>
                  </div>
                  <span className="num text-sm font-extrabold text-brand-royal">
                    {formatEGP(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* الفاتورة */}
          <div className="border-b border-brand-royal/10 bg-brand-ivory/50 p-6 sm:p-8">
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-brand-midnight/65">إجمالي المنتجات</dt>
                <dd className="num font-bold text-brand-midnight">{formatEGP(order.subtotal)}</dd>
              </div>
              {order.discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <dt>خصم {order.promoCode ? `(${order.promoCode})` : ""}</dt>
                  <dd className="num font-bold">− {formatEGP(order.discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="text-brand-midnight/65">رسوم التوصيل</dt>
                <dd className="num font-bold text-brand-midnight">{formatEGP(order.deliveryFee)}</dd>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-brand-royal/25 pt-3">
                <dt className="text-base font-extrabold text-brand-midnight">الإجمالي</dt>
                <dd className="num text-xl font-extrabold text-brand-royal">
                  {formatEGP(order.total)}
                </dd>
              </div>
            </dl>
          </div>

          {/* بيانات التوصيل والدفع */}
          <div className="grid gap-6 p-6 sm:grid-cols-2 sm:p-8">
            <div className="flex flex-col gap-3">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-midnight">
                <MapPin className="size-4 text-brand-darkgold" />
                عنوان التوصيل
              </h3>
              <div className="flex flex-col gap-1.5 text-sm leading-relaxed text-brand-midnight/70">
                <p className="flex items-center gap-2 font-bold text-brand-midnight">
                  <User className="size-3.5 text-brand-royal/60" />
                  {order.customer.fullName}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="size-3.5 text-brand-royal/60" />
                  <span className="num" dir="ltr">{order.customer.phone}</span>
                </p>
                <p>
                  {order.customer.governorate} — {order.customer.area}
                </p>
                <p>{order.customer.address}</p>
                {order.customer.notes && (
                  <p className="text-xs text-brand-midnight/50">
                    ملاحظات: {order.customer.notes}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-midnight">
                <Banknote className="size-4 text-brand-darkgold" />
                طريقة الدفع
              </h3>
              <div className="flex items-center gap-2.5 rounded-xl border border-brand-royal/12 bg-brand-ivory/60 p-3.5">
                {order.paymentMethod === "cod" ? (
                  <>
                    <Banknote className="size-5 text-brand-darkgold" />
                    <div>
                      <p className="text-sm font-bold text-brand-midnight">الدفع عند الاستلام</p>
                      <p className="text-xs text-brand-midnight/55">
                        هتدفع للمندوب عند استلام الطلب
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <CreditCard className="size-5 text-brand-darkgold" />
                    <div>
                      <p className="text-sm font-bold text-brand-midnight">
                        الدفع الإلكتروني
                        <span className="ms-2 rounded-full bg-brand-royal/10 px-2 py-0.5 text-[10px] font-bold text-brand-royal">
                          تجريبي
                        </span>
                      </p>
                      <p className="text-xs text-brand-midnight/55">
                        لم تتم أي عملية دفع حقيقية
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.75 }}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
        >
          <button
            onClick={() => navigate({ page: "products" })}
            className="w-full rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-10 py-4 text-base font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 hover:shadow-xl sm:w-auto"
          >
            العودة للتسوق
          </button>
          <button
            onClick={() => navigate({ page: "home" })}
            className="w-full rounded-xl border-2 border-brand-royal/20 px-10 py-4 text-base font-bold text-brand-royal transition-all hover:border-brand-gold hover:text-brand-darkgold sm:w-auto"
          >
            الصفحة الرئيسية
          </button>
        </motion.div>
      </section>
    </div>
  );
}
