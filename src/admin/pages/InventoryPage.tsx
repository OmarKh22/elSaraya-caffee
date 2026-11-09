"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  Boxes,
  Coins,
  PackageX,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api";
import { PageHeader } from "../components/ui";
import { formatEGP, formatNumber } from "@/lib/format";
import { movementTypeLabels } from "../types";
import { cn } from "@/lib/utils";
import { useAdminAuth } from "../store";

export function InventoryPage() {
  const queryClient = useQueryClient();
  const canWrite = useAdminAuth((s) => s.can("inventory:write"));
  const [adjustTarget, setAdjustTarget] = useState<{ id: string; name: string; type: "in" | "out" } | null>(null);
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [movementFilter, setMovementFilter] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "inventory"],
    queryFn: () => adminApi.inventory.overview(),
  });

  const adjust = useMutation({
    mutationFn: () =>
      adminApi.inventory.adjust({
        productId: adjustTarget!.id,
        type: adjustTarget!.type,
        quantity: Number(quantity),
        reason,
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "inventory"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
      toast.success(
        adjustTarget?.type === "in"
          ? `تم تسجيل كمية واردة — الرصيد الآن ${formatNumber(res.quantity)}`
          : `تم خصم الكمية — الرصيد الآن ${formatNumber(res.quantity)}`
      );
      setAdjustTarget(null);
      setQuantity("");
      setReason("");
    },
    onError: (e) => toast.error(e.message),
  });

  const rows = data?.rows ?? [];
  const movements = (data?.movements ?? []).filter(
    (m) => !movementFilter || m.type === movementFilter
  );

  return (
    <div>
      <PageHeader title="إدارة المخزون" breadcrumb={["لوحة التحكم", "المخزون"]} />

      {/* ملخص */}
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard
          icon={<Boxes className="size-5" />}
          label="إجمالي المنتجات"
          value={isLoading ? "…" : formatNumber(data?.totals.products ?? 0)}
          tone="royal"
        />
        <SummaryCard
          icon={<Coins className="size-5" />}
          label="قيمة المخزون (بالتكلفة)"
          value={isLoading ? "…" : formatEGP(data?.totals.totalValue ?? 0)}
          tone="gold"
        />
        <SummaryCard
          icon={<AlertTriangle className="size-5" />}
          label="منتجات منخفضة"
          value={isLoading ? "…" : formatNumber(data?.totals.lowCount ?? 0)}
          tone="amber"
        />
        <SummaryCard
          icon={<PackageX className="size-5" />}
          label="منتجات منتهية"
          value={isLoading ? "…" : formatNumber(data?.totals.outCount ?? 0)}
          tone="rose"
        />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_400px]">
        {/* جدول المخزون */}
        <div className="overflow-hidden rounded-2xl border border-brand-royal/10 bg-white shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
          <div className="border-b border-brand-royal/10 bg-brand-ivory/50 px-5 py-3.5">
            <h3 className="font-display text-base font-bold text-brand-midnight">
              المخزون حسب المنتج
            </h3>
          </div>
          <div className="max-h-[620px] overflow-y-auto">
            {isLoading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-14 animate-pulse rounded-xl bg-brand-royal/5" />
                ))}
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-white/95 backdrop-blur">
                  <tr className="border-b border-brand-royal/10 text-xs font-extrabold text-brand-midnight/55">
                    <th className="px-4 py-3 text-start">المنتج</th>
                    <th className="px-3 py-3 text-center">الرصيد</th>
                    <th className="px-3 py-3 text-center">الحد الأدنى</th>
                    <th className="px-3 py-3 text-center">القيمة</th>
                    {canWrite && <th className="px-3 py-3 text-center">حركة</th>}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr
                      key={r.id}
                      className={cn(
                        "border-b border-brand-royal/5 transition-colors last:border-0 hover:bg-brand-gold/4",
                        r.state === "out" && "bg-[#b3413b]/4",
                        r.state === "low" && "bg-amber-500/4"
                      )}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          { }
                          <img src={r.image} alt="" className="size-10 rounded-lg object-cover" loading="lazy" />
                          <div>
                            <p className="font-bold text-brand-midnight">{r.name}</p>
                            <p className="num text-[10.5px] text-brand-midnight/45" dir="ltr">{r.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={cn(
                            "num inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold",
                            r.state === "out" && "bg-[#b3413b]/10 text-[#b3413b]",
                            r.state === "low" && "bg-amber-500/12 text-amber-700",
                            r.state === "in" && "bg-emerald-600/10 text-emerald-700"
                          )}
                        >
                          {r.state === "out" && <PackageX className="size-3.5" />}
                          {formatNumber(r.quantity)}
                        </span>
                      </td>
                      <td className="num px-3 py-3 text-center text-xs text-brand-midnight/55">
                        {formatNumber(r.minStock)}
                      </td>
                      <td className="num px-3 py-3 text-center text-xs font-bold text-brand-royal">
                        {formatEGP(r.value)}
                      </td>
                      {canWrite && (
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setAdjustTarget({ id: r.id, name: r.name, type: "in" })}
                              aria-label={`إضافة كمية لـ ${r.name}`}
                              title="تسجيل كمية واردة"
                              className="grid size-8 place-items-center rounded-lg bg-emerald-600/10 text-emerald-700 transition-colors hover:bg-emerald-600 hover:text-white"
                            >
                              <ArrowUpCircle className="size-4.5" />
                            </button>
                            <button
                              onClick={() => setAdjustTarget({ id: r.id, name: r.name, type: "out" })}
                              aria-label={`خصم كمية من ${r.name}`}
                              title="تسجيل كمية صادرة"
                              className="grid size-8 place-items-center rounded-lg bg-[#b3413b]/10 text-[#b3413b] transition-colors hover:bg-[#b3413b] hover:text-white"
                            >
                              <ArrowDownCircle className="size-4.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* سجل الحركات */}
        <div className="rounded-2xl border border-brand-royal/10 bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="font-display text-base font-bold text-brand-midnight">
              آخر حركات المخزون
            </h3>
            <select
              value={movementFilter}
              onChange={(e) => setMovementFilter(e.target.value)}
              aria-label="تصفية الحركات"
              className="cursor-pointer rounded-lg border border-brand-royal/15 px-2 py-1.5 text-[11px] font-bold text-brand-midnight focus-visible:outline-none"
            >
              <option value="">الكل</option>
              <option value="in">وارد</option>
              <option value="out">صادر</option>
              <option value="order-deduct">خصم طلب</option>
              <option value="cancel-restore">استرجاع إلغاء</option>
              <option value="return-restore">استرجاع مرتجع</option>
              <option value="adjust">تعديل</option>
            </select>
          </div>
          <div className="scrollbar-thin flex max-h-[600px] flex-col gap-2 overflow-y-auto pl-1">
            {movements.map((m) => (
              <div
                key={m.id}
                className="rounded-xl border border-brand-royal/8 p-3 transition-colors hover:border-brand-gold/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-brand-midnight">{m.productName}</p>
                  <span
                    className={cn(
                      "num rounded-full px-2 py-0.5 text-xs font-extrabold",
                      m.quantity > 0 ? "bg-emerald-600/10 text-emerald-700" : "bg-[#b3413b]/10 text-[#b3413b]"
                    )}
                  >
                    {m.quantity > 0 ? "+" : ""}
                    {formatNumber(m.quantity)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-brand-midnight/55">
                  {movementTypeLabels[m.type] ?? m.type} — {m.reason}
                </p>
                <p className="num mt-1 text-[10.5px] text-brand-midnight/40">
                  {m.createdBy ?? "النظام"} ·{" "}
                  {new Intl.DateTimeFormat("ar-EG", { dateStyle: "short", timeStyle: "short" }).format(
                    new Date(m.createdAt)
                  )}
                  {m.orderId ? ` · ${m.orderId}` : ""}
                </p>
              </div>
            ))}
            {movements.length === 0 && !isLoading && (
              <p className="py-8 text-center text-sm text-brand-midnight/45">لا حركات مطابقة</p>
            )}
          </div>
        </div>
      </div>

      {/* حوار تسجيل حركة */}
      {adjustTarget && (
        <div
          className="fixed inset-0 z-[91] grid place-items-center bg-brand-midnight/60 p-4 backdrop-blur-sm"
          onClick={() => setAdjustTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-luxe"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={cn("font-display text-lg font-bold", adjustTarget.type === "in" ? "text-emerald-700" : "text-[#b3413b]")}>
              {adjustTarget.type === "in" ? "تسجيل كمية واردة" : "تسجيل كمية صادرة"}
            </h3>
            <p className="mt-1 text-sm text-brand-midnight/60">{adjustTarget.name}</p>
            <label className="mt-5 flex flex-col gap-2">
              <span className="text-sm font-extrabold text-brand-midnight">الكمية</span>
              <input
                type="number"
                min="1"
                autoFocus
                dir="ltr"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="input-luxe num w-full rounded-xl border border-brand-royal/20 px-4 py-3 text-start text-lg font-extrabold focus-visible:outline-none"
              />
            </label>
            <label className="mt-4 flex flex-col gap-2">
              <span className="text-sm font-extrabold text-brand-midnight">السبب</span>
              <input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder={adjustTarget.type === "in" ? "مثال: استلام توريد جديد" : "مثال: تلف — أو استخدام داخلي"}
                className="input-luxe w-full rounded-xl border border-brand-royal/20 px-4 py-3 text-sm focus-visible:outline-none"
              />
            </label>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setAdjustTarget(null)}
                className="flex-1 rounded-xl border-2 border-brand-royal/15 py-2.5 text-sm font-bold text-brand-midnight/70 transition-colors hover:border-brand-royal/40"
              >
                إلغاء
              </button>
              <button
                onClick={() => adjust.mutate()}
                disabled={adjust.isPending}
                className={cn(
                  "flex-1 rounded-xl py-2.5 text-sm font-extrabold text-white transition-all disabled:opacity-60",
                  adjustTarget.type === "in" ? "bg-emerald-700 hover:brightness-110" : "bg-[#b3413b] hover:brightness-110"
                )}
              >
                {adjust.isPending ? "جاري الحفظ..." : "تأكيد الحركة"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: "royal" | "gold" | "amber" | "rose";
}) {
  const tones = {
    royal: "bg-brand-royal/10 text-brand-royal",
    gold: "bg-brand-gold/15 text-brand-darkgold",
    amber: "bg-amber-500/10 text-amber-700",
    rose: "bg-[#b3413b]/10 text-[#b3413b]",
  };
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-brand-royal/10 bg-white p-4 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
      <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", tones[tone])}>{icon}</span>
      <div className="min-w-0">
        <p className="truncate text-xs font-bold text-brand-midnight/55">{label}</p>
        <p className="num mt-1 text-lg font-extrabold text-brand-midnight">{value}</p>
      </div>
    </div>
  );
}
