"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Percent, Plus, TicketPercent, Trash2, ToggleLeft, ToggleRight } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api";
import { ConfirmDialog, PageHeader } from "../components/ui";
import type { AdminPromotion } from "../types";
import { formatEGP, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAdminAuth } from "../store";

const inputClass =
  "input-luxe w-full rounded-xl border border-brand-royal/20 bg-white px-4 py-2.5 text-sm text-brand-midnight placeholder:text-brand-midnight/35 focus-visible:outline-none";

export function PromotionsPage() {
  const queryClient = useQueryClient();
  const canWrite = useAdminAuth((s) => s.can("promotions:write"));
  const [showForm, setShowForm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminPromotion | null>(null);
  const [form, setForm] = useState({
    code: "",
    type: "percent" as "percent" | "fixed",
    value: "",
    minOrderValue: "",
    maxDiscount: "",
    startsAt: new Date().toISOString().slice(0, 10),
    expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().slice(0, 10),
    usageLimit: "",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "promotions"],
    queryFn: () => adminApi.promotions.list(),
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin", "promotions"] });

  const create = useMutation({
    mutationFn: () =>
      adminApi.promotions.create({
        code: form.code,
        type: form.type,
        value: Number(form.value),
        minOrderValue: Number(form.minOrderValue || 0),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        startsAt: form.startsAt,
        expiresAt: form.expiresAt,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        active: true,
      }),
    onSuccess: () => {
      invalidate();
      toast.success("تم إنشاء كود الخصم — يمكن للعملاء استخدامه فوراً عند الدفع");
      setShowForm(false);
      setForm((f) => ({ ...f, code: "", value: "", maxDiscount: "", usageLimit: "" }));
    },
    onError: (e) => toast.error(e.message),
  });

  const toggle = useMutation({
    mutationFn: (p: AdminPromotion) => adminApi.promotions.update(p.id, { active: !p.active }),
    onSuccess: (_d, p) => {
      invalidate();
      toast.success(p.active ? `تم إيقاف كود ${p.code}` : `تم تفعيل كود ${p.code}`);
    },
    onError: (e) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.promotions.remove(id),
    onSuccess: () => {
      invalidate();
      toast.success("تم حذف الكود");
      setDeleteTarget(null);
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <div>
      <PageHeader
        title="الخصومات والعروض"
        breadcrumb={["لوحة التحكم", "الخصومات"]}
        action={
          canWrite ? (
            <button
              onClick={() => setShowForm((v) => !v)}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-5 py-2.5 text-sm font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110"
            >
              <Plus className="size-4.5" />
              كود خصم جديد
            </button>
          ) : undefined
        }
      />

      {/* نموذج الإنشاء */}
      {showForm && canWrite && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            create.mutate();
          }}
          className="mb-6 rounded-2xl border border-brand-gold/40 bg-white p-6 shadow-luxe"
        >
          <h3 className="mb-5 flex items-center gap-2 font-display text-lg font-bold text-brand-midnight">
            <TicketPercent className="size-5 text-brand-darkgold" />
            كود خصم جديد
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-brand-midnight/70">الكود (إنجليزي)</span>
              <input
                dir="ltr"
                required
                value={form.code}
                onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="SARAYA20"
                className={cn(inputClass, "text-start font-bold tracking-wider")}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-brand-midnight/70">نوع الخصم</span>
              <select
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as "percent" | "fixed" }))}
                className={cn(inputClass, "cursor-pointer")}
              >
                <option value="percent">نسبة مئوية ٪</option>
                <option value="fixed">مبلغ ثابت ج.م</option>
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-brand-midnight/70">
                القيمة {form.type === "percent" ? "(٪)" : "(ج.م)"}
              </span>
              <input
                type="number"
                min="1"
                required
                dir="ltr"
                value={form.value}
                onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
                placeholder={form.type === "percent" ? "10" : "50"}
                className={cn(inputClass, "num text-start")}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-brand-midnight/70">الحد الأدنى للطلب</span>
              <input
                type="number"
                min="0"
                dir="ltr"
                value={form.minOrderValue}
                onChange={(e) => setForm((f) => ({ ...f, minOrderValue: e.target.value }))}
                placeholder="0"
                className={cn(inputClass, "num text-start")}
              />
            </label>
            {form.type === "percent" && (
              <label className="flex flex-col gap-1.5">
                <span className="text-xs font-extrabold text-brand-midnight/70">أقصى خصم (اختياري)</span>
                <input
                  type="number"
                  min="0"
                  dir="ltr"
                  value={form.maxDiscount}
                  onChange={(e) => setForm((f) => ({ ...f, maxDiscount: e.target.value }))}
                  placeholder="بلا حد"
                  className={cn(inputClass, "num text-start")}
                />
              </label>
            )}
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-brand-midnight/70">حد الاستخدام (اختياري)</span>
              <input
                type="number"
                min="1"
                dir="ltr"
                value={form.usageLimit}
                onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))}
                placeholder="بلا حد"
                className={cn(inputClass, "num text-start")}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-brand-midnight/70">يبدأ من</span>
              <input
                type="date"
                required
                dir="ltr"
                value={form.startsAt}
                onChange={(e) => setForm((f) => ({ ...f, startsAt: e.target.value }))}
                className={cn(inputClass, "num text-start")}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-extrabold text-brand-midnight/70">ينتهي في</span>
              <input
                type="date"
                required
                dir="ltr"
                value={form.expiresAt}
                onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
                className={cn(inputClass, "num text-start")}
              />
            </label>
          </div>
          <div className="mt-5 flex gap-3">
            <button
              type="submit"
              disabled={create.isPending}
              className="rounded-xl bg-brand-royal px-8 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-brand-royal-deep disabled:opacity-60"
            >
              {create.isPending ? "جاري الإنشاء..." : "إنشاء الكود"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-xl border-2 border-brand-royal/15 px-6 py-2.5 text-sm font-bold text-brand-midnight/60 transition-colors hover:border-brand-royal/40"
            >
              إلغاء
            </button>
          </div>
        </form>
      )}

      {/* القائمة */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.items ?? []).map((p) => {
            const status = !p.active ? "موقوف" : p.expired ? "منتهي الصلاحية" : "مفعّل";
            const statusTone = p.active && !p.expired ? "emerald" : "amber";
            return (
              <div
                key={p.id}
                className={cn(
                  "relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)] transition-all",
                  statusTone === "emerald" ? "border-emerald-600/25" : "border-amber-500/30"
                )}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="num font-display text-2xl font-extrabold tracking-wider text-brand-royal" dir="ltr">
                      {p.code}
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-sm font-bold text-brand-darkgold">
                      <Percent className="size-3.5" />
                      {p.type === "percent"
                        ? `خصم ${formatNumber(p.value)}٪`
                        : `خصم ${formatEGP(p.value)}`}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10.5px] font-extrabold",
                      statusTone === "emerald" ? "bg-emerald-600/10 text-emerald-700" : "bg-amber-500/12 text-amber-700"
                    )}
                  >
                    {status}
                  </span>
                </div>

                <div className="flex flex-col gap-1 text-[11.5px] text-brand-midnight/60">
                  {p.minOrderValue > 0 && <p>الحد الأدنى للطلب: {formatEGP(p.minOrderValue)}</p>}
                  {p.maxDiscount && <p>أقصى خصم: {formatEGP(p.maxDiscount)}</p>}
                  <p className="num">
                    الصلاحية: {new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(p.startsAt))}
                    {" — "}
                    {new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(p.expiresAt))}
                  </p>
                  <p>
                    الاستخدام: <span className="num">{formatNumber(p.usedCount)}</span>
                    {p.usageLimit ? ` من ${formatNumber(p.usageLimit)}` : " (بلا حد)"}
                  </p>
                </div>

                <div className="mt-auto flex items-center gap-1.5 border-t border-brand-royal/8 pt-3">
                  {canWrite && (
                    <>
                      <button
                        onClick={() => toggle.mutate(p)}
                        aria-label={p.active ? "إيقاف" : "تفعيل"}
                        className={cn(
                          "flex flex-1 items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-extrabold transition-colors",
                          p.active
                            ? "border-amber-500/30 text-amber-700 hover:bg-amber-500/8"
                            : "border-emerald-600/30 text-emerald-700 hover:bg-emerald-600/8"
                        )}
                      >
                        {p.active ? <ToggleRight className="size-4" /> : <ToggleLeft className="size-4" />}
                        {p.active ? "إيقاف" : "تفعيل"}
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(p.code).catch(() => null);
                          toast.info(`تم نسخ الكود: ${p.code}`);
                        }}
                        aria-label="نسخ الكود"
                        className="grid size-9 place-items-center rounded-lg border border-brand-royal/15 text-brand-royal transition-colors hover:border-brand-gold"
                      >
                        <Copy className="size-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(p)}
                        aria-label="حذف"
                        className="grid size-9 place-items-center rounded-lg border border-[#b3413b]/25 text-[#b3413b] transition-colors hover:bg-[#b3413b]/8"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {(data?.items ?? []).length === 0 && (
            <p className="col-span-full rounded-2xl border border-dashed border-brand-royal/20 bg-white py-14 text-center text-sm text-brand-midnight/50">
              لا أكواد خصم بعد — أنشئ أول كود وابدأ جذب عملائك
            </p>
          )}
        </div>
      )}

      <p className="mt-6 rounded-xl border border-dashed border-brand-royal/20 bg-white/70 px-4 py-3 text-center text-xs leading-relaxed text-brand-midnight/55">
        أكواد الخصم تُتحقق تلقائياً عند الدفع: التفعيل، التواريخ، حد الاستخدام، الحد الأدنى
        للطلب، وسقف الخصم — كلها مفروضة على الخادم قبل قبول الطلب.
      </p>

      <ConfirmDialog
        open={!!deleteTarget}
        danger
        title={`حذف كود ${deleteTarget?.code ?? ""}؟`}
        description="لن يتمكن العملاء من استخدامه بعد الحذف. الطلبات السابقة التي استخدمته لا تتأثر."
        confirmLabel="حذف الكود"
        loading={remove.isPending}
        onConfirm={() => deleteTarget && remove.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
