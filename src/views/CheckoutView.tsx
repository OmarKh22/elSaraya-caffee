"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Banknote,
  ChevronLeft,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  User,
} from "lucide-react";
import { toast } from "sonner";
import type { CustomerInfo, OrderItemSnapshot, PaymentMethod } from "@/lib/types";
import { resolveCart } from "@/lib/cart";
import { useSiteSettings } from "@/store/site-settings";
import { formatEGP, formatNumber, generateOrderId, egPhoneIsValid, grindLabel, weightLabel } from "@/lib/format";
import { useCartStore } from "@/store/cart";
import { useOrdersStore } from "@/store/orders";
import { navigate } from "@/hooks/useHashRoute";
import { SmartImage } from "@/components/common/SmartImage";
import { cn } from "@/lib/utils";

interface FormErrors {
  fullName?: string;
  phone?: string;
  governorate?: string;
  area?: string;
  address?: string;
}

const inputClass =
  "input-luxe w-full rounded-xl border border-brand-royal/20 bg-brand-softwhite px-4 py-3 text-sm text-brand-midnight placeholder:text-brand-midnight/35 transition-colors focus-visible:outline-none";

export function CheckoutView() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const addOrder = useOrdersStore((s) => s.addOrder);

  const resolvedItems = useMemo(() => resolveCart(items), [items]);
  const subtotal = resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  const settings = useSiteSettings();

  /* كود الخصم */
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoChecking, setPromoChecking] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  const discount = promo?.discount ?? 0;
  const totalAfterDiscount = Math.max(0, subtotal - discount);

  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoChecking(true);
    setPromoError(null);
    try {
      const res = await fetch("/api/promotions/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setPromo({ code: data.code, discount: data.discount });
        toast.success(data.message);
      } else {
        setPromoError(data.error ?? "تعذر التحقق من الكود");
        setPromo(null);
      }
    } catch {
      setPromoError("تعذر التحقق من الكود حالياً — حاول مرة أخرى");
    } finally {
      setPromoChecking(false);
    }
  };

  const [form, setForm] = useState<CustomerInfo>({
    fullName: "",
    phone: "",
    governorate: "",
    area: "",
    address: "",
    notes: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = form.governorate
    ? settings.deliveryGovernorates.find((g) => g.name === form.governorate)?.fee ?? 70
    : 0;
  const total = totalAfterDiscount + deliveryFee;

  const set = (key: keyof CustomerInfo) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (form.fullName.trim().length < 3) {
      next.fullName = "من فضلك أدخل الاسم بالكامل (٣ أحرف على الأقل)";
    }
    if (!egPhoneIsValid(form.phone)) {
      next.phone = "أدخل رقم موبايل مصري صحيح — مثال: ٠١٠١٢٣٤٥٦٧٨";
    }
    if (!form.governorate) {
      next.governorate = "من فضلك اختر المحافظة";
    }
    if (form.area.trim().length < 2) {
      next.area = "أدخل اسم المنطقة أو الحي";
    }
    if (form.address.trim().length < 8) {
      next.address = "اكتب العنوان بالتفصيل: الشارع، رقم العقار، الدور، علامة مميزة";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("راجع البيانات المطلوبة", {
        description: "في حقول محتاجة تعبئة صحيحة قبل إتمام الطلب.",
      });
      return false;
    }
    return true;
  };

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedItems.length === 0 || submitting) return;
    if (!validate()) return;

    setSubmitting(true);

    const orderItems: OrderItemSnapshot[] = resolvedItems.map((i) => ({
      name: i.product.name,
      weightLabel: i.weight ? weightLabel(i.weight) : undefined,
      grindLabel: i.grind ? grindLabel(i.grind) : undefined,
      qty: i.qty,
      lineTotal: i.lineTotal,
      image: i.product.image,
    }));

    /* إرسال الطلب لقاعدة البيانات — يصل فوراً للوحة التحكم.
       عند تعذر الاتصال نحفظه محلياً كنسخة احتياطية. */
    let orderId = "";
    let savedTotal = total;
    let savedDiscount = discount;
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: resolvedItems.map((i) => ({
            productId: i.productId,
            weight: i.weight,
            grind: i.grind,
            qty: i.qty,
          })),
          paymentMethod: payment,
          promoCode: promo?.code ?? null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "تعذر إرسال الطلب", {
          description: "راجع بياناتك وحاول مرة أخرى.",
        });
        setSubmitting(false);
        return;
      }
      orderId = data.id;
      savedTotal = data.total;
      savedDiscount = data.discount;
    } catch {
      orderId = generateOrderId();
      toast.info("تم تسجيل طلبك محلياً", {
        description: "تعذر الاتصال بالخدمة — سيتم تأكيد الطلب هاتفياً.",
      });
    }

    /* نسخة محلية لعرض التأكيد */
    addOrder({
      id: orderId,
      createdAt: new Date().toISOString(),
      customer: form,
      items: orderItems,
      subtotal,
      discount: savedDiscount,
      deliveryFee,
      total: savedTotal,
      paymentMethod: payment,
    });
    clearCart();
    setSubmitting(false);
    toast.success("تم استلام طلبك بنجاح");
    navigate({ page: "order", id: orderId });
  };

  /* ===== سلة فاضية ===== */
  if (resolvedItems.length === 0) {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 bg-brand-ivory px-4 pt-24 text-center">
        <span className="grid size-24 place-items-center rounded-full bg-brand-royal/8 text-brand-royal">
          <ShoppingBag className="size-10" strokeWidth={1.2} />
        </span>
        <h1 className="font-display text-3xl font-bold text-brand-midnight">
          مفيش حاجة لإتمامها
        </h1>
        <p className="max-w-sm text-sm leading-relaxed text-brand-midnight/60">
          سلتك فاضية — أضف قهوتك المفضلة أولاً وبعدها نكمل الطلب مع بعض.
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

  return (
    <div className="bg-brand-ivory">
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
            إتمام الطلب
          </motion.h1>
          <p className="text-sm text-brand-ivory/65">
            خطوة أخيرة وطلبك يكون في السكة — املأ بياناتك واختار طريقة الدفع.
          </p>
        </div>
      </section>

      <form
        onSubmit={submitOrder}
        noValidate
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
      >
        <div className="grid items-start gap-8 lg:grid-cols-[1fr_400px]">
          {/* بيانات العميل */}
          <div className="flex flex-col gap-6">
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border border-brand-royal/12 bg-brand-softwhite p-6 shadow-[0_10px_30px_-18px_rgb(23_31_80/0.3)] sm:p-8"
            >
              <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-brand-midnight">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-royal/8 text-brand-royal">
                  <User className="size-4.5" strokeWidth={1.8} />
                </span>
                بيانات التوصيل
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field label="الاسم بالكامل" required error={errors.fullName}>
                  <input
                    type="text"
                    value={form.fullName}
                    onChange={set("fullName")}
                    placeholder="مثال: أحمد محمد عبد الله"
                    className={cn(inputClass, errors.fullName && "border-[#b3413b]/60")}
                    autoComplete="name"
                  />
                </Field>

                <Field label="رقم الهاتف" required error={errors.phone}>
                  <input
                    type="tel"
                    dir="ltr"
                    value={form.phone}
                    onChange={set("phone")}
                    placeholder="01012345678"
                    className={cn(
                      inputClass,
                      "num text-start",
                      errors.phone && "border-[#b3413b]/60"
                    )}
                    autoComplete="tel"
                    inputMode="numeric"
                  />
                </Field>

                <Field label="المحافظة" required error={errors.governorate}>
                  <select
                    value={form.governorate}
                    onChange={set("governorate")}
                    className={cn(
                      inputClass,
                      "cursor-pointer",
                      !form.governorate && "text-brand-midnight/40",
                      errors.governorate && "border-[#b3413b]/60"
                    )}
                  >
                    <option value="">اختر المحافظة...</option>
                    {settings.deliveryGovernorates.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name} — توصيل بـ {formatNumber(g.fee)} ج.م
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="المنطقة / الحي" required error={errors.area}>
                  <input
                    type="text"
                    value={form.area}
                    onChange={set("area")}
                    placeholder="مثال: مدينة نصر — الحي العاشر"
                    className={cn(inputClass, errors.area && "border-[#b3413b]/60")}
                  />
                </Field>

                <Field
                  label="العنوان بالتفصيل"
                  required
                  error={errors.address}
                  className="sm:col-span-2"
                >
                  <textarea
                    value={form.address}
                    onChange={set("address")}
                    placeholder="الشارع، رقم العقار، الدور، الشقة، وأي علامة مميزة تساعد المندوب..."
                    rows={3}
                    className={cn(
                      inputClass,
                      "resize-none leading-relaxed",
                      errors.address && "border-[#b3413b]/60"
                    )}
                  />
                </Field>

                <Field label="ملاحظات إضافية (اختياري)" className="sm:col-span-2">
                  <textarea
                    value={form.notes ?? ""}
                    onChange={set("notes")}
                    placeholder="أي تعليمات خاصة بالطلب أو التوصيل..."
                    rows={2}
                    className={cn(inputClass, "resize-none leading-relaxed")}
                  />
                </Field>
              </div>
            </motion.section>

            {/* طريقة الدفع */}
            <motion.section
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-3xl border border-brand-royal/12 bg-brand-softwhite p-6 shadow-[0_10px_30px_-18px_rgb(23_31_80/0.3)] sm:p-8"
            >
              <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-brand-midnight">
                <span className="grid size-9 place-items-center rounded-xl bg-brand-royal/8 text-brand-royal">
                  <Banknote className="size-4.5" strokeWidth={1.8} />
                </span>
                طريقة الدفع
              </h2>

              <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                {settings.codEnabled && (
                  <PaymentOption
                    active={payment === "cod"}
                    onClick={() => setPayment("cod")}
                    icon={<Banknote className="size-6" strokeWidth={1.6} />}
                    title="الدفع عند الاستلام"
                    desc="ادفع كاش للمندوب عند استلام طلبك — الأكثر أماناً وراحة."
                  />
                )}
                {settings.onlineDemoEnabled && (
                  <PaymentOption
                    active={payment === "online-demo"}
                    onClick={() => setPayment("online-demo")}
                    icon={<CreditCard className="size-6" strokeWidth={1.6} />}
                    title="الدفع الإلكتروني"
                    badge="تجريبي"
                    desc="تجربة فقط — لا تتم أي عملية دفع حقيقية في هذه النسخة."
                  />
                )}
              </div>

              <p className="mt-5 flex items-start gap-2 rounded-xl bg-brand-royal/5 p-3.5 text-xs leading-relaxed text-brand-midnight/60">
                <Lock className="mt-0.5 size-4 shrink-0 text-brand-darkgold" />
                بياناتك تُحفظ على جهازك فقط في هذه النسخة التجريبية — والبنية
                جاهزة للربط بخدمات الدفع والتوصيل الفعلية لاحقاً.
              </p>
            </motion.section>
          </div>

          {/* ملخص الطلب */}
          <motion.aside
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="flex flex-col gap-4 rounded-3xl border border-brand-royal/12 bg-brand-softwhite p-6 shadow-luxe lg:sticky lg:top-28"
          >
            <h2 className="font-display text-xl font-bold text-brand-midnight">
              ملخص الطلب
            </h2>

            <ul className="scrollbar-thin flex max-h-72 flex-col gap-3 overflow-y-auto pl-1">
              {resolvedItems.map((item) => (
                <li key={item.key} className="flex items-center gap-3">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                    <SmartImage
                      src={item.product.image}
                      alt={item.product.name}
                      wrapperClassName="h-full w-full"
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-brand-midnight">
                      {item.product.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-brand-midnight/55">
                      {item.weight ? `${weightLabel(item.weight)}` : "قطعة"}
                      {item.grind ? ` · ${grindLabel(item.grind)}` : ""}
                      {" · "}
                      <span className="num">× {formatNumber(item.qty)}</span>
                    </p>
                  </div>
                  <span className="num text-sm font-extrabold text-brand-royal">
                    {formatEGP(item.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="flex flex-col gap-3 border-t border-dashed border-brand-royal/25 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-brand-midnight/65">إجمالي المنتجات</dt>
                <dd className="num font-bold text-brand-midnight">{formatEGP(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <dt className="flex items-center gap-1.5">
                    خصم ({promo?.code})
                    <button
                      type="button"
                      onClick={() => {
                        setPromo(null);
                        setPromoInput("");
                      }}
                      className="text-[11px] font-bold text-brand-midnight/40 underline transition-colors hover:text-[#b3413b]"
                    >
                      إزالة
                    </button>
                  </dt>
                  <dd className="num font-bold">− {formatEGP(discount)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-brand-midnight/65">
                  <MapPin className="size-4" />
                  التوصيل {form.governorate ? `(${form.governorate})` : ""}
                </dt>
                <dd className="num font-bold text-brand-midnight">
                  {form.governorate ? formatEGP(deliveryFee) : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-brand-royal/25 pt-3">
                <dt className="text-base font-extrabold text-brand-midnight">الإجمالي</dt>
                <dd className="num text-2xl font-extrabold text-brand-royal">
                  {formatEGP(total)}
                </dd>
              </div>
            </dl>

            {/* كود الخصم */}
            {!promo && (
              <div className="mt-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      setPromoError(null);
                    }}
                    placeholder="كود الخصم (إن وجد)"
                    aria-label="كود الخصم"
                    dir="ltr"
                    className={cn(
                      inputClass,
                      "flex-1 py-2.5 text-center text-sm font-bold tracking-wider uppercase",
                      promoError && "border-[#b3413b]/60"
                    )}
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    disabled={promoChecking || !promoInput.trim()}
                    className="rounded-xl border-2 border-brand-royal/25 px-4 py-2 text-sm font-bold text-brand-royal transition-all hover:border-brand-gold hover:text-brand-darkgold disabled:opacity-40"
                  >
                    {promoChecking ? "جاري التحقق..." : "تطبيق"}
                  </button>
                </div>
                {promoError && (
                  <p role="alert" className="mt-1.5 text-xs font-semibold text-[#b3413b]">
                    {promoError}
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold py-4 text-base font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 hover:shadow-xl disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-5 animate-spin" />
                  {payment === "online-demo" ? "جاري تأكيد الدفع..." : "جاري تأكيد الطلب..."}
                </>
              ) : (
                <>
                  <ShieldCheck className="size-5" />
                  تأكيد الطلب — <span className="num">{formatEGP(total)}</span>
                </>
              )}
            </button>

            <p className="text-center text-[11px] leading-relaxed text-brand-midnight/50">
              بالضغط على تأكيد الطلب أنت توافق على التواصل معك هاتفياً لتأكيد
              التفاصيل عند الحاجة.
            </p>
          </motion.aside>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-2", className)}>
      <span className="text-sm font-extrabold text-brand-midnight">
        {label}
        {required && <span className="ms-1 text-[#b3413b]">*</span>}
      </span>
      {children}
      {error && (
        <span role="alert" className="text-xs font-semibold text-[#b3413b]">
          {error}
        </span>
      )}
    </label>
  );
}

function PaymentOption({
  active,
  onClick,
  icon,
  title,
  desc,
  badge,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  desc: string;
  badge?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative flex flex-col items-start gap-2.5 rounded-2xl border-2 p-5 text-start transition-all duration-300",
        active
          ? "border-brand-gold bg-gradient-to-b from-brand-gold/12 to-transparent shadow-gold"
          : "border-brand-royal/15 bg-brand-softwhite hover:border-brand-gold/50"
      )}
    >
      <span className="flex w-full items-center justify-between">
        <span
          className={cn(
            "grid size-11 place-items-center rounded-xl transition-colors",
            active ? "bg-brand-gold/20 text-brand-darkgold" : "bg-brand-royal/8 text-brand-royal"
          )}
        >
          {icon}
        </span>
        <span
          className={cn(
            "grid size-5 place-items-center rounded-full border-2 transition-all",
            active ? "border-brand-gold bg-brand-gold" : "border-brand-royal/30"
          )}
          aria-hidden="true"
        >
          {active && <span className="size-2 rounded-full bg-brand-midnight" />}
        </span>
      </span>
      <span className="flex items-center gap-2">
        <span className="font-extrabold text-brand-midnight">{title}</span>
        {badge && (
          <span className="rounded-full bg-brand-royal/10 px-2 py-0.5 text-[10px] font-bold text-brand-royal">
            {badge}
          </span>
        )}
      </span>
      <span className="text-xs leading-relaxed text-brand-midnight/60">{desc}</span>
    </button>
  );
}
