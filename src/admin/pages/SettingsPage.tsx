"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, Globe, Loader2, Save, Store, Truck } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api";
import { PageHeader } from "../components/ui";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "@/store/site-settings";

const inputClass =
  "input-luxe w-full rounded-xl border border-brand-royal/20 bg-white px-4 py-2.5 text-sm text-brand-midnight placeholder:text-brand-midnight/35 focus-visible:outline-none";

interface StoreInfo {
  name: string;
  description: string;
  phone: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  whatsapp: string;
}

interface DeliverySettings {
  governorates: { name: string; fee: number }[];
  freeDeliveryThreshold: number | null;
  estimatedTime: string;
}

interface PaymentSettings {
  cod: boolean;
  onlineDemo: boolean;
}

interface WebsiteSettings {
  heroBadge: string;
  heroTitle: string;
  heroHeadline: string;
  heroDescription: string;
  ctaTitle: string;
  ctaDescription: string;
  testimonialsNote: string;
}

const tabs = [
  { id: "store", label: "بيانات المتجر", icon: Store },
  { id: "delivery", label: "التوصيل", icon: Truck },
  { id: "payment", label: "الدفع", icon: Banknote },
  { id: "website", label: "محتوى الموقع", icon: Globe },
] as const;

export function SettingsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("store");
  const [store, setStore] = useState<StoreInfo | null>(null);
  const [delivery, setDelivery] = useState<DeliverySettings | null>(null);
  const [payment, setPayment] = useState<PaymentSettings | null>(null);
  const [website, setWebsite] = useState<WebsiteSettings | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => adminApi.settings.get(),
  });

  useEffect(() => {
    if (data?.settings) {
      const s = data.settings as Record<string, Record<string, unknown>>;
      setStore((s.storeInfo as unknown as StoreInfo) ?? null);
      setDelivery((s.delivery as unknown as DeliverySettings) ?? null);
      setPayment((s.payment as unknown as PaymentSettings) ?? null);
      setWebsite((s.website as unknown as WebsiteSettings) ?? null);
    }
  }, [data]);

  const save = useMutation({
    mutationFn: () => {
      const body: Record<string, unknown> = {};
      if (store) body.storeInfo = store;
      if (delivery) body.delivery = delivery;
      if (payment) body.payment = payment;
      if (website) body.website = { ...website };
      return adminApi.settings.save(body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      toast.success("تم حفظ الإعدادات — والتغييرات ظهرت على الموقع");
      /* إعادة تحميل إعدادات الموقع فوراً */
      import("@/store/site-settings").then((m) => m.loadSiteSettings());
    },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading || !store || !delivery || !payment || !website) {
    return (
      <div className="grid h-72 place-items-center">
        <Loader2 className="size-8 animate-spin text-brand-royal" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="إعدادات المتجر"
        breadcrumb={["لوحة التحكم", "الإعدادات"]}
        action={
          <button
            onClick={() => save.mutate()}
            disabled={save.isPending}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-6 py-2.5 text-sm font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 disabled:opacity-60"
          >
            <Save className="size-4.5" />
            {save.isPending ? "جاري الحفظ..." : "حفظ ونشر"}
          </button>
        }
      />

      {/* التبويبات */}
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            aria-pressed={tab === t.id}
            className={cn(
              "flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-extrabold transition-all",
              tab === t.id
                ? "border-brand-gold bg-brand-gold/10 text-brand-darkgold"
                : "border-brand-royal/12 bg-white text-brand-midnight/55 hover:border-brand-royal/35"
            )}
          >
            <t.icon className="size-4.5" />
            {t.label}
          </button>
        ))}
      </div>

      {/* بيانات المتجر */}
      {tab === "store" && (
        <section className="grid gap-4 rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)] sm:grid-cols-2">
          <Field label="اسم المتجر">
            <input className={inputClass} value={store.name} onChange={(e) => setStore({ ...store, name: e.target.value })} />
          </Field>
          <Field label="رقم الهاتف">
            <input dir="ltr" className={cn(inputClass, "num text-start")} value={store.phone} onChange={(e) => setStore({ ...store, phone: e.target.value })} />
          </Field>
          <Field label="البريد الإلكتروني">
            <input dir="ltr" className={cn(inputClass, "text-start")} value={store.email} onChange={(e) => setStore({ ...store, email: e.target.value })} />
          </Field>
          <Field label="العنوان">
            <input className={inputClass} value={store.address} onChange={(e) => setStore({ ...store, address: e.target.value })} />
          </Field>
          <Field label="وصف المتجر" className="sm:col-span-2">
            <textarea rows={3} className={cn(inputClass, "resize-none leading-relaxed")} value={store.description} onChange={(e) => setStore({ ...store, description: e.target.value })} />
          </Field>
          <Field label="رابط فيسبوك">
            <input dir="ltr" className={cn(inputClass, "text-start")} value={store.facebook} onChange={(e) => setStore({ ...store, facebook: e.target.value })} />
          </Field>
          <Field label="رابط إنستغرام">
            <input dir="ltr" className={cn(inputClass, "text-start")} value={store.instagram} onChange={(e) => setStore({ ...store, instagram: e.target.value })} />
          </Field>
        </section>
      )}

      {/* التوصيل */}
      {tab === "delivery" && (
        <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
          <div className="mb-5 grid gap-4 sm:grid-cols-2">
            <Field label="مدة التوصيل التقديرية">
              <input className={inputClass} value={delivery.estimatedTime} onChange={(e) => setDelivery({ ...delivery, estimatedTime: e.target.value })} />
            </Field>
            <Field label="حد التوصيل المجاني (ج.م — اتركه فارغاً للتعطيل)">
              <input
                type="number"
                min="0"
                dir="ltr"
                className={cn(inputClass, "num text-start")}
                value={delivery.freeDeliveryThreshold ?? ""}
                onChange={(e) =>
                  setDelivery({
                    ...delivery,
                    freeDeliveryThreshold: e.target.value ? Number(e.target.value) : null,
                  })
                }
                placeholder="مثال: 750"
              />
            </Field>
          </div>
          <h4 className="mb-3 text-sm font-extrabold text-brand-midnight/70">
            رسوم التوصيل حسب المحافظة — تظهر مباشرة للعملاء عند الدفع
          </h4>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {delivery.governorates.map((g, i) => (
              <label key={g.name} className="flex items-center justify-between gap-3 rounded-xl border border-brand-royal/12 bg-brand-ivory/40 px-4 py-2.5">
                <span className="text-sm font-bold text-brand-midnight">{g.name}</span>
                <input
                  type="number"
                  min="0"
                  dir="ltr"
                  value={g.fee}
                  onChange={(e) => {
                    const list = [...delivery.governorates];
                    list[i] = { name: g.name, fee: Number(e.target.value) };
                    setDelivery({ ...delivery, governorates: list });
                  }}
                  aria-label={`رسوم التوصيل إلى ${g.name}`}
                  className="num w-20 rounded-lg border border-brand-royal/20 bg-white px-2 py-1.5 text-center text-sm font-extrabold text-brand-royal focus-visible:outline-none"
                />
              </label>
            ))}
          </div>
        </section>
      )}

      {/* الدفع */}
      {tab === "payment" && (
        <section className="flex flex-col gap-4 rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
          <ToggleRow
            title="الدفع عند الاستلام"
            description="يظهر كخيار أساسي للعملاء — يُحصَّل عند التسليم"
            checked={payment.cod}
            onChange={(v) => setPayment({ ...payment, cod: v })}
          />
          <ToggleRow
            title="الدفع الإلكتروني (تجريبي)"
            description="خيار تجريبي لا ينفذ أي عملية دفع حقيقية — جاهز للربط ببوابة دفع مستقبلاً"
            checked={payment.onlineDemo}
            onChange={(v) => setPayment({ ...payment, onlineDemo: v })}
          />
          <p className="rounded-xl bg-brand-royal/5 px-4 py-3 text-xs leading-relaxed text-brand-midnight/55">
            لإضافة بوابة دفع حقيقية (مثل فوري أو باي موب أو ستريب) ستُضاف مفاتيحها في
            متغيرات بيئة الخادم فقط — ولا تُخزن أي مفاتيح في كود الواجهة أبداً.
          </p>
        </section>
      )}

      {/* محتوى الموقع */}
      {tab === "website" && (
        <section className="grid gap-4 rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)] sm:grid-cols-2">
          <div className="sm:col-span-2 rounded-xl border border-dashed border-brand-gold/40 bg-brand-gold/5 px-4 py-2.5 text-center text-xs font-bold text-brand-darkgold">
            التغييرات هنا تنشر مباشرة على الصفحة الرئيسية للموقع بعد الحفظ
          </div>
          <Field label="شارة الواجهة (فوق العنوان)">
            <input className={inputClass} value={website.heroBadge} onChange={(e) => setWebsite({ ...website, heroBadge: e.target.value })} />
          </Field>
          <Field label="العنوان الرئيسي">
            <input className={inputClass} value={website.heroTitle} onChange={(e) => setWebsite({ ...website, heroTitle: e.target.value })} />
          </Field>
          <Field label="العنوان الفرعي">
            <input className={inputClass} value={website.heroHeadline} onChange={(e) => setWebsite({ ...website, heroHeadline: e.target.value })} />
          </Field>
          <Field label="وصف الواجهة" className="sm:col-span-2">
            <textarea rows={3} className={cn(inputClass, "resize-none leading-relaxed")} value={website.heroDescription} onChange={(e) => setWebsite({ ...website, heroDescription: e.target.value })} />
          </Field>
          <Field label="عنوان قسم الدعوة الأخيرة">
            <input className={inputClass} value={website.ctaTitle} onChange={(e) => setWebsite({ ...website, ctaTitle: e.target.value })} />
          </Field>
          <Field label="وصف قسم الدعوة الأخيرة">
            <input className={inputClass} value={website.ctaDescription} onChange={(e) => setWebsite({ ...website, ctaDescription: e.target.value })} />
          </Field>
          <Field label="ملاحظة قسم آراء العملاء" className="sm:col-span-2">
            <input className={inputClass} value={website.testimonialsNote} onChange={(e) => setWebsite({ ...website, testimonialsNote: e.target.value })} />
          </Field>
        </section>
      )}
    </div>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-xs font-extrabold text-brand-midnight/70">{label}</span>
      {children}
    </label>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className="flex items-center justify-between gap-4 rounded-xl border border-brand-royal/12 p-4 text-start transition-colors hover:border-brand-gold/50"
    >
      <div>
        <p className="text-sm font-extrabold text-brand-midnight">{title}</p>
        <p className="mt-0.5 text-xs text-brand-midnight/55">{description}</p>
      </div>
      <span
        className={cn(
          "h-7 w-12 shrink-0 rounded-full p-1 transition-colors",
          checked ? "bg-emerald-600" : "bg-brand-royal/20"
        )}
      >
        <span
          className={cn(
            "block size-5 rounded-full bg-white shadow transition-transform",
            checked ? "-translate-x-5" : "translate-x-0"
          )}
        />
      </span>
    </button>
  );
}
