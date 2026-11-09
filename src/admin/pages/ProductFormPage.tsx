"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Save, Send, Star } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api";
import { PageHeader } from "../components/ui";
import { formatNumber } from "@/lib/format";
import { navigate } from "@/hooks/useHashRoute";
import { cn } from "@/lib/utils";

const inputClass =
  "input-luxe w-full rounded-xl border border-brand-royal/20 bg-white px-4 py-2.5 text-sm text-brand-midnight placeholder:text-brand-midnight/35 focus-visible:outline-none";

const categories = [
  { id: "turkish", name: "بن تركي" },
  { id: "mawagoj", name: "بن محوج" },
  { id: "plain", name: "بن سادة" },
  { id: "arabic", name: "قهوة عربية" },
  { id: "espresso", name: "قهوة إسبريسو" },
  { id: "accessories", name: "مستلزمات القهوة" },
];

const imageOptions = [
  "/images/products/turki-sada.jpg",
  "/images/products/turki-mawagoj.jpg",
  "/images/products/turki-wast.jpg",
  "/images/products/mawagoj-makhsos.jpg",
  "/images/products/brazil.jpg",
  "/images/products/colombia.jpg",
  "/images/products/espresso-italiano.jpg",
  "/images/products/arabic-qahwa.jpg",
  "/images/products/light-roast.jpg",
  "/images/products/dark-roast.jpg",
  "/images/products/dallah-copper.jpg",
  "/images/products/cups-set.jpg",
  "/images/products/hand-grinder.jpg",
];

interface FormState {
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  categoryId: string;
  type: "coffee" | "accessory";
  basePrice: string;
  oldPrice: string;
  weight500: string;
  weight1000: string;
  cost: string;
  image: string;
  gallery: string[];
  roastLevel: string;
  notes: string[];
  quantity: string;
  minStock: string;
  popularity: string;
  bestSeller: boolean;
  isNew: boolean;
}

const emptyForm: FormState = {
  name: "", slug: "", sku: "", shortDescription: "", description: "",
  categoryId: "turkish", type: "coffee", basePrice: "", oldPrice: "",
  weight500: "", weight1000: "", cost: "", image: imageOptions[0], gallery: [],
  roastLevel: "وسط", notes: [], quantity: "0", minStock: "5", popularity: "50",
  bestSeller: false, isNew: false,
};

export function ProductFormPage({
  mode,
  productId,
}: {
  mode: "create" | "edit";
  productId?: string;
}) {
  const { data: existing, isLoading } = useQuery({
    queryKey: ["admin", "product", productId],
    queryFn: () => adminApi.products.get(productId!),
    enabled: mode === "edit" && !!productId,
  });

  if (mode === "edit") {
    if (isLoading) {
      return (
        <div className="grid place-items-center py-24">
          <Loader2 className="size-8 animate-spin text-brand-royal" />
        </div>
      );
    }
    if (!existing) {
      return (
        <div className="rounded-2xl border border-dashed border-[#b3413b]/30 bg-white py-16 text-center text-sm font-bold text-[#b3413b]">
          المنتج غير موجود — يمكن أن يكون حُذف من مستخدم آخر
        </div>
      );
    }
    return <ProductFormInner key={existing.id} mode="edit" productId={existing.id} initial={existing} />;
  }
  return <ProductFormInner key="new" mode="create" initial={null} />;
}

function toFormState(
  existing: AdminProduct & { description: string; gallery: string[]; notes: string[] }
): FormState {
  return {
    name: existing.name,
    slug: existing.slug,
    sku: existing.sku,
    shortDescription: existing.shortDescription ?? "",
    description: existing.description ?? "",
    categoryId: existing.category?.id ?? existing.categoryId ?? "turkish",
    type: existing.type,
    basePrice: String(existing.basePrice),
    oldPrice: existing.oldPrice ? String(existing.oldPrice) : "",
    weight500: existing.weight500 ? String(existing.weight500) : "",
    weight1000: existing.weight1000 ? String(existing.weight1000) : "",
    cost: String(existing.cost ?? 0),
    image: existing.image,
    gallery: existing.gallery ?? [],
    roastLevel: existing.roastLevel ?? "",
    notes: existing.notes ?? [],
    quantity: String(existing.quantity),
    minStock: String(existing.minStock),
    popularity: String(existing.popularity ?? 50),
    bestSeller: existing.bestSeller,
    isNew: existing.isNew,
  };
}

function ProductFormInner({
  mode,
  productId,
  initial,
}: {
  mode: "create" | "edit";
  productId?: string;
  initial: (AdminProduct & { description: string; gallery: string[]; notes: string[] }) | null;
}) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<FormState>(initial ? toFormState(initial) : emptyForm);
  const [notesInput, setNotesInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key as string]: "" }));
  };

  const validate = (publish: boolean): boolean => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = "اسم المنتج مطلوب (٣ أحرف على الأقل)";
    if (!form.categoryId) next.categoryId = "اختر التصنيف";
    const price = Number(form.basePrice);
    if (!Number.isFinite(price) || price <= 0) next.basePrice = "أدخل سعراً صحيحاً";
    if (publish && form.shortDescription.trim().length < 10)
      next.shortDescription = "الوصف المختصر مطلوب للنشر (١٠ أحرف على الأقل)";
    if (publish && form.description.trim().length < 20)
      next.description = "الوصف التفصيلي مطلوب للنشر";
    if (publish && form.type === "coffee" && form.notes.length === 0)
      next.notes = "أضف سمة مذاق واحدة على الأقل للنشر";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      toast.error("أكمل الحقول المطلوبة", { description: "هناك حقول ناقصة أو غير صحيحة." });
      return false;
    }
    return true;
  };

  const buildBody = (status: "draft" | "published") => ({
    name: form.name.trim(),
    slug: form.slug.trim() || undefined,
    sku: form.sku.trim() || undefined,
    shortDescription: form.shortDescription.trim(),
    description: form.description.trim(),
    categoryId: form.categoryId,
    type: form.type,
    basePrice: Number(form.basePrice),
    oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
    weight500: form.weight500 ? Number(form.weight500) : null,
    weight1000: form.weight1000 ? Number(form.weight1000) : null,
    cost: Number(form.cost || 0),
    image: form.image,
    gallery: form.gallery,
    roastLevel: form.type === "coffee" && form.roastLevel ? form.roastLevel : null,
    notes: form.notes,
    quantity: Number(form.quantity || 0),
    minStock: Number(form.minStock || 5),
    popularity: Number(form.popularity || 50),
    bestSeller: form.bestSeller,
    isNew: form.isNew,
    status,
  });

  const save = useMutation({
    mutationFn: async (status: "draft" | "published") => {
      if (mode === "create") return adminApi.products.create(buildBody(status));
      return adminApi.products.update(productId!, buildBody(status));
    },
    onSuccess: (res, status) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      toast.success(
        status === "published"
          ? "تم نشر المنتج — ظهر فوراً على المتجر"
          : "تم حفظ المنتج كمسودة"
      );
      navigate({ page: "admin-products" });
    },
    onError: (e) => toast.error(e.message),
  });

  const computed500 = useMemo(() => {
    const base = Number(form.basePrice);
    if (!Number.isFinite(base) || base <= 0) return "—";
    return formatNumber(Math.round(base * 1.9));
  }, [form.basePrice]);

  const addNote = () => {
    const note = notesInput.trim();
    if (note && !form.notes.includes(note)) set("notes", [...form.notes, note]);
    setNotesInput("");
  };

  return (
    <div>
      <PageHeader
        title={mode === "create" ? "إضافة منتج جديد" : `تعديل: ${form.name || "منتج"}`}
        breadcrumb={["لوحة التحكم", "المنتجات", mode === "create" ? "إضافة" : "تعديل"]}
        action={
          <button
            onClick={() => navigate({ page: "admin-products" })}
            className="flex items-center gap-1.5 rounded-xl border border-brand-royal/20 bg-white px-4 py-2 text-sm font-bold text-brand-royal transition-colors hover:border-brand-gold"
          >
            <ArrowLeft className="size-4" />
            رجوع للقائمة
          </button>
        }
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (validate(true)) save.mutate("published");
        }}
        className="grid items-start gap-5 lg:grid-cols-[1fr_360px]"
      >
        <div className="flex flex-col gap-5">
          {/* المعلومات الأساسية */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-5 font-display text-lg font-bold text-brand-midnight">المعلومات الأساسية</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="اسم المنتج" required error={errors.name} className="sm:col-span-2">
                <input className={inputClass} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="مثال: بن تركي فاخر" />
              </Field>
              <Field label="وصف مختصر" required error={errors.shortDescription} className="sm:col-span-2">
                <input className={inputClass} value={form.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} placeholder="سطر واحد يظهر في بطاقة المنتج" />
              </Field>
              <Field label="الوصف التفصيلي" required error={errors.description} className="sm:col-span-2">
                <textarea rows={4} className={cn(inputClass, "resize-none leading-relaxed")} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="وصف تسويقي كامل يظهر في صفحة المنتج" />
              </Field>
              <Field label="التصنيف" required error={errors.categoryId}>
                <select className={cn(inputClass, "cursor-pointer")} value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </Field>
              <Field label="نوع المنتج">
                <select className={cn(inputClass, "cursor-pointer")} value={form.type} onChange={(e) => set("type", e.target.value as "coffee" | "accessory")}>
                  <option value="coffee">قهوة (بأوزان وطحون)</option>
                  <option value="accessory">مستلزم (قطعة واحدة)</option>
                </select>
              </Field>
              {form.type === "coffee" && (
                <Field label="درجة التحميص">
                  <select className={cn(inputClass, "cursor-pointer")} value={form.roastLevel} onChange={(e) => set("roastLevel", e.target.value)}>
                    <option value="فاتح">فاتح</option>
                    <option value="وسط">وسط</option>
                    <option value="غامق">غامق</option>
                  </select>
                </Field>
              )}
              <Field label="شارة «الأكثر طلباً»">
                <button
                  type="button"
                  onClick={() => set("bestSeller", !form.bestSeller)}
                  aria-pressed={form.bestSeller}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border px-4 py-2.5 text-sm font-bold transition-all",
                    form.bestSeller
                      ? "border-brand-gold bg-brand-gold/10 text-brand-darkgold"
                      : "border-brand-royal/20 bg-white text-brand-midnight/50"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Star className={cn("size-4", form.bestSeller && "fill-brand-gold")} />
                    {form.bestSeller ? "مفعّلة" : "غير مفعّلة"}
                  </span>
                  <span className={cn("h-6 w-11 rounded-full p-0.5 transition-colors", form.bestSeller ? "bg-brand-gold" : "bg-brand-royal/20")}>
                    <span className={cn("block size-5 rounded-full bg-white transition-transform", form.bestSeller ? "-translate-x-5" : "translate-x-0")} />
                  </span>
                </button>
              </Field>
            </div>
          </section>

          {/* التسعير */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-5 font-display text-lg font-bold text-brand-midnight">
              التسعير والمتغيرات
              <span className="ms-2 text-xs font-normal text-brand-midnight/45">
                {form.type === "coffee" ? "أسعار الأوزان — اتركه فارغاً لاستخدام المعادلة (×١٫٩ / ×٣٫٦)" : "سعر القطعة الواحدة"}
              </span>
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Field label={form.type === "coffee" ? "سعر ٢٥٠ جم (أساسي)" : "السعر"} required error={errors.basePrice}>
                <input type="number" min="1" dir="ltr" className={cn(inputClass, "num text-start")} value={form.basePrice} onChange={(e) => set("basePrice", e.target.value)} placeholder="95" />
              </Field>
              {form.type === "coffee" && (
                <>
                  <Field label="سعر ٥٠٠ جم" hint={`الافتراضي: ${computed500}`}>
                    <input type="number" min="1" dir="ltr" className={cn(inputClass, "num text-start")} value={form.weight500} onChange={(e) => set("weight500", e.target.value)} placeholder="اتركه فارغاً" />
                  </Field>
                  <Field label="سعر ١ كيلو" hint="الافتراضي: ×٣٫٦">
                    <input type="number" min="1" dir="ltr" className={cn(inputClass, "num text-start")} value={form.weight1000} onChange={(e) => set("weight1000", e.target.value)} placeholder="اتركه فارغاً" />
                  </Field>
                </>
              )}
              <Field label="السعر قبل الخصم" hint="يظهر مشطوباً في المتجر">
                <input type="number" min="0" dir="ltr" className={cn(inputClass, "num text-start")} value={form.oldPrice} onChange={(e) => set("oldPrice", e.target.value)} placeholder="اختياري" />
              </Field>
              <Field label="تكلفة الوحدة (٢٥٠جم)" hint="لتقارير الربحية — سرية">
                <input type="number" min="0" dir="ltr" className={cn(inputClass, "num text-start")} value={form.cost} onChange={(e) => set("cost", e.target.value)} placeholder="0" />
              </Field>
            </div>
            {form.type === "coffee" && (
              <p className="mt-4 rounded-xl bg-brand-royal/5 px-4 py-3 text-xs leading-relaxed text-brand-midnight/60">
                أنواع الطحن المتاحة تلقائياً للعملاء: حبوب كاملة · ناعم · وسط · خشن —
                وتُحسب من نفس مخزون المنتج.
              </p>
            )}
          </section>

          {/* السمات */}
          {form.type === "coffee" && (
            <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
              <h3 className="mb-5 font-display text-lg font-bold text-brand-midnight">سمات المذاق</h3>
              <div className="flex flex-wrap gap-2">
                {form.notes.map((note) => (
                  <span key={note} className="inline-flex items-center gap-2 rounded-lg border border-brand-gold/40 bg-brand-gold/8 px-3 py-1.5 text-xs font-bold text-brand-darkgold">
                    {note}
                    <button
                      type="button"
                      onClick={() => set("notes", form.notes.filter((n) => n !== note))}
                      aria-label={`حذف سمة ${note}`}
                      className="text-brand-darkgold/50 hover:text-[#b3413b]"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  className={inputClass}
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addNote();
                    }
                  }}
                  placeholder="مثال: رغوة كريمية — ثم اضغط Enter"
                />
                <button type="button" onClick={addNote} className="rounded-xl bg-brand-royal px-5 text-sm font-bold text-white transition-colors hover:bg-brand-royal-deep">
                  إضافة
                </button>
              </div>
              {errors.notes && <p className="mt-2 text-xs font-bold text-[#b3413b]">{errors.notes}</p>}
            </section>
          )}
        </div>

        {/* العمود الجانبي */}
        <div className="flex flex-col gap-5">
          {/* الصورة */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">الصورة الرئيسية</h3>
            { }
            <img src={form.image} alt="صورة المنتج" className="aspect-[5/4] w-full rounded-xl object-cover" />
            <div className="mt-3 grid max-h-44 grid-cols-4 gap-2 overflow-y-auto">
              {imageOptions.map((img) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => set("image", img)}
                  aria-label={`اختيار صورة ${img}`}
                  className={cn(
                    "overflow-hidden rounded-lg border-2 transition-all",
                    form.image === img ? "border-brand-gold" : "border-transparent opacity-60 hover:opacity-100"
                  )}
                >
                  { }
                  <img src={img} alt="" className="aspect-square w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
            <Field label="مسار صورة مخصص" className="mt-3">
              <input dir="ltr" className={cn(inputClass, "text-start text-xs")} value={form.image} onChange={(e) => set("image", e.target.value)} />
            </Field>
          </section>

          {/* المخزون والترميز */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-5 font-display text-lg font-bold text-brand-midnight">المخزون والترميز</h3>
            <div className="grid gap-4">
              <Field label="الكمية المتاحة">
                <input type="number" min="0" dir="ltr" className={cn(inputClass, "num text-start")} value={form.quantity} onChange={(e) => set("quantity", e.target.value)} />
              </Field>
              <Field label="الحد الأدنى للمخزون" hint="يصدر تنبيه عند الوصول إليه">
                <input type="number" min="0" dir="ltr" className={cn(inputClass, "num text-start")} value={form.minStock} onChange={(e) => set("minStock", e.target.value)} />
              </Field>
              <Field label="رمز المنتج (SKU)" hint="يُولَّد تلقائياً إن تُرك فارغاً">
                <input dir="ltr" className={cn(inputClass, "text-start")} value={form.sku} onChange={(e) => set("sku", e.target.value)} placeholder="SRY-TRK-999" />
              </Field>
              <Field label="المعرف في الرابط (slug)" hint="يُولَّد تلقائياً إن تُرك فارغاً">
                <input dir="ltr" className={cn(inputClass, "text-start")} value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="turki-fakher" />
              </Field>
              <Field label="درجة الشعبية (٠-١٠٠)" hint="تتحكم في الترتيب والعرض">
                <input type="number" min="0" max="100" dir="ltr" className={cn(inputClass, "num text-start")} value={form.popularity} onChange={(e) => set("popularity", e.target.value)} />
              </Field>
            </div>
          </section>

          {/* أزرار الحفظ */}
          <div className="sticky bottom-4 flex flex-col gap-2.5 rounded-2xl border border-brand-gold/30 bg-white/95 p-4 shadow-luxe backdrop-blur">
            <button
              type="submit"
              disabled={save.isPending}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold py-3.5 text-sm font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110 disabled:opacity-60"
            >
              {save.isPending ? <Loader2 className="size-4.5 animate-spin" /> : <Send className="size-4.5" />}
              {save.isPending ? "جاري الحفظ..." : "نشر المنتج على المتجر"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (validate(false)) save.mutate("draft");
              }}
              disabled={save.isPending}
              className="flex items-center justify-center gap-2 rounded-xl border-2 border-brand-royal/25 py-3 text-sm font-extrabold text-brand-royal transition-colors hover:border-brand-gold hover:text-brand-darkgold disabled:opacity-60"
            >
              <Save className="size-4.5" />
              حفظ كمسودة
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  required,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-xs font-extrabold text-brand-midnight/70">
        {label}
        {required && <span className="ms-1 text-[#b3413b]">*</span>}
      </span>
      {children}
      {error ? (
        <span role="alert" className="text-[11px] font-bold text-[#b3413b]">{error}</span>
      ) : hint ? (
        <span className="text-[10.5px] text-brand-midnight/45">{hint}</span>
      ) : null}
    </label>
  );
}
