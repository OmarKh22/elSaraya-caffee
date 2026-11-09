"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Ban,
  Banknote,
  CreditCard,
  MapPin,
  Package,
  Phone,
  Printer,
  RotateCcw,
  Save,
  StickyNote,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api";
import { ConfirmDialog, PageHeader, StatusBadge } from "../components/ui";
import { formatEGP, formatNumber } from "@/lib/format";
import { navigate } from "@/hooks/useHashRoute";
import { orderStatusLabels, paymentStatusLabels } from "../types";
import { cn } from "@/lib/utils";

const statusFlow = [
  "new", "review", "confirmed", "preparing", "ready", "shipped", "delivered",
];

export function OrderDetailsPage({ orderId }: { orderId: string }) {
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState<{ status: string; label: string } | null>(null);
  const [notes, setNotes] = useState<string | null>(null);
  const [saveNotes, setSaveNotes] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "order", orderId],
    queryFn: () => adminApi.orders.get(orderId),
  });

  const order = data?.order;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "order", orderId] });
    queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "inventory"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
  };

  const updateOrder = useMutation({
    mutationFn: (body: Record<string, unknown>) => adminApi.orders.update(orderId, body),
    onSuccess: (res, body) => {
      invalidate();
      if (body.status) {
        toast.success(`تم تحديث الحالة إلى «${orderStatusLabels[body.status as string]}»`, {
          description: res.stockChanged ? "تم تحديث المخزون وتسجيل الحركة تلقائياً." : undefined,
        });
      } else if (body.paymentStatus) {
        toast.success(`تم تحديث حالة الدفع إلى «${paymentStatusLabels[body.paymentStatus as string]}»`);
      } else {
        toast.success("تم حفظ الملاحظات الداخلية");
      }
      setConfirm(null);
    },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading || !order) {
    return (
      <div className="grid h-72 place-items-center">
        <span className="size-10 animate-spin rounded-full border-4 border-brand-royal/20 border-t-brand-royal" />
      </div>
    );
  }

  const currentIdx = statusFlow.indexOf(order.status);
  const notesValue = notes ?? order.internalNotes ?? "";
  const grossProfit = order.subtotal - order.discount - order.costTotal;

  return (
    <div>
      <PageHeader
        title={`الطلب ${order.id}`}
        breadcrumb={["لوحة التحكم", "الطلبات", order.id]}
        action={
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl border border-brand-royal/20 bg-white px-4 py-2 text-sm font-bold text-brand-royal transition-colors hover:border-brand-gold"
            >
              <Printer className="size-4" />
              طباعة الفاتورة
            </button>
            <button
              onClick={() => navigate({ page: "admin-orders" })}
              className="flex items-center gap-1.5 rounded-xl border border-brand-royal/20 bg-white px-4 py-2 text-sm font-bold text-brand-royal transition-colors hover:border-brand-gold"
            >
              <ArrowLeft className="size-4" />
              رجوع
            </button>
          </div>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-5">
          {/* مسار الحالة */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-5 flex items-center gap-2 font-display text-lg font-bold text-brand-midnight">
              <Package className="size-5 text-brand-darkgold" />
              تحديث حالة الطلب
            </h3>

            {/* مسار التقدم */}
            {order.status !== "cancelled" && order.status !== "returned" ? (
              <div className="mb-6 flex items-center">
                {statusFlow.map((st, i) => (
                  <div key={st} className="flex flex-1 items-center last:flex-none">
                    <button
                      onClick={() =>
                        i > currentIdx &&
                        setConfirm({ status: st, label: orderStatusLabels[st] })
                      }
                      disabled={i > currentIdx + 1}
                      title={orderStatusLabels[st]}
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full border-2 text-[11px] font-extrabold transition-all",
                        i <= currentIdx
                          ? "border-brand-gold bg-gradient-to-br from-brand-gold to-brand-darkgold text-brand-midnight"
                          : i === currentIdx + 1
                            ? "border-brand-royal/40 bg-white text-brand-royal hover:scale-110 hover:border-brand-gold"
                            : "border-brand-royal/15 bg-white text-brand-midnight/30"
                      )}
                    >
                      {formatNumber(i + 1)}
                    </button>
                    {i < statusFlow.length - 1 && (
                      <div
                        className={cn(
                          "h-0.5 flex-1",
                          i < currentIdx ? "bg-brand-gold" : "bg-brand-royal/15"
                        )}
                      />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className={cn(
                  "mb-6 rounded-xl px-4 py-3 text-sm font-extrabold",
                  order.status === "cancelled" ? "bg-[#b3413b]/8 text-[#b3413b]" : "bg-orange-600/8 text-orange-700"
                )}
              >
                هذا الطلب {order.status === "cancelled" ? "ملغي" : "مرتجع"} — يمكنك إعادة تنشيطه بتغيير الحالة أدناه.
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {Object.entries(orderStatusLabels).map(([st, label]) => (
                <button
                  key={st}
                  onClick={() => st !== order.status && setConfirm({ status: st, label })}
                  disabled={updateOrder.isPending}
                  className={cn(
                    "rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition-all",
                    st === order.status
                      ? "border-brand-gold bg-brand-gold/10 text-brand-darkgold"
                      : "border-brand-royal/12 text-brand-midnight/60 hover:border-brand-royal/40 hover:text-brand-royal"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* حالة الدفع */}
            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-brand-royal/10 pt-4">
              <span className="text-xs font-extrabold text-brand-midnight/60">حالة الدفع:</span>
              {(["pending", "paid", "refunded"] as const).map((ps) => (
                <button
                  key={ps}
                  onClick={() =>
                    ps !== order.paymentStatus &&
                    updateOrder.mutate({ paymentStatus: ps })
                  }
                  disabled={updateOrder.isPending}
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-extrabold transition-all",
                    order.paymentStatus === ps
                      ? "border-brand-royal bg-brand-royal text-white"
                      : "border-brand-royal/15 text-brand-midnight/55 hover:border-brand-royal/40"
                  )}
                >
                  {paymentStatusLabels[ps]}
                </button>
              ))}
              <span className="text-[11px] text-brand-midnight/45">
                (الطريقة: {order.paymentMethod === "cod" ? "الدفع عند الاستلام" : "دفع إلكتروني — تجريبي"})
              </span>
            </div>

            <p className="mt-4 rounded-xl bg-brand-royal/5 px-4 py-3 text-[11px] leading-relaxed text-brand-midnight/55">
              الدخول في حالة «تم التأكيد» يخصم المخزون مرة واحدة فقط. الإلغاء أو الإرجيع بعد الخصم يعيد الكمية تلقائياً ويوثق حركة المخزون.
            </p>
          </section>

          {/* المنتجات */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">
              المنتجات المطلوبة
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-brand-royal/10 text-xs font-extrabold text-brand-midnight/55">
                    <th className="pb-2.5 text-start">المنتج</th>
                    <th className="pb-2.5 text-center">المتغير</th>
                    <th className="pb-2.5 text-center">الكمية</th>
                    <th className="pb-2.5 text-center">سعر الوحدة</th>
                    <th className="pb-2.5 text-end">الإجمالي</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.items ?? []).map((item) => (
                    <tr key={item.id} className="border-b border-brand-royal/5 last:border-0">
                      <td className="py-3 font-bold text-brand-midnight">{item.name}</td>
                      <td className="py-3 text-center text-xs text-brand-midnight/60">
                        {item.weightLabel ?? "—"}
                        {item.grindLabel ? ` · ${item.grindLabel}` : ""}
                      </td>
                      <td className="num py-3 text-center font-extrabold">{formatNumber(item.qty)}</td>
                      <td className="num py-3 text-center">{formatEGP(item.unitPrice)}</td>
                      <td className="num py-3 text-end font-extrabold text-brand-royal">
                        {formatEGP(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* الخط الزمني */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">
              سجل حالة الطلب
            </h3>
            <div className="relative space-y-4 border-r-2 border-brand-gold/30 pr-5">
              {[...(order.events ?? [])].reverse().map((ev) => (
                <div key={ev.id} className="relative">
                  <span className="absolute -right-[27px] top-1 grid size-4 place-items-center rounded-full border-2 border-brand-gold bg-white">
                    <span className="size-1.5 rounded-full bg-brand-gold" />
                  </span>
                  <p className="text-sm font-extrabold text-brand-midnight">
                    {orderStatusLabels[ev.status] ?? ev.status}
                  </p>
                  <p className="num mt-0.5 text-[11px] text-brand-midnight/50">
                    {new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(
                      new Date(ev.createdAt)
                    )}
                  </p>
                  {ev.note && <p className="mt-1 text-xs text-brand-midnight/60">{ev.note}</p>}
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* العمود الجانبي */}
        <div className="flex flex-col gap-5">
          {/* الفاتورة */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">ملخص الفاتورة</h3>
            <dl className="flex flex-col gap-2.5 text-sm">
              <Row label="إجمالي المنتجات" value={formatEGP(order.subtotal)} />
              {order.discount > 0 && (
                <Row
                  label={`خصم ${order.promoCode ? `(${order.promoCode})` : ""}`}
                  value={`− ${formatEGP(order.discount)}`}
                  tone="emerald"
                />
              )}
              <Row label="رسوم التوصيل" value={formatEGP(order.deliveryFee)} />
              <div className="border-t border-dashed border-brand-royal/20 pt-3">
                <Row label="الإجمالي النهائي" value={formatEGP(order.total)} bold />
              </div>
              <Row label="تكلفة البضاعة" value={formatEGP(order.costTotal)} muted />
              <Row label="هامش الربح" value={formatEGP(grossProfit)} tone="emerald" />
            </dl>
          </section>

          {/* بيانات العميل */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">بيانات العميل</h3>
            <div className="flex flex-col gap-3 text-sm">
              <p className="flex items-center gap-2.5 font-bold text-brand-midnight">
                <User className="size-4 text-brand-royal/60" />
                {order.fullName}
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="size-4 text-brand-royal/60" />
                <a href={`tel:${order.phone}`} className="num text-brand-royal hover:underline" dir="ltr">
                  {order.phone}
                </a>
              </p>
              <p className="flex items-start gap-2.5 leading-relaxed text-brand-midnight/70">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-royal/60" />
                {order.governorate} — {order.area}
                <br />
                {order.address}
              </p>
              <p className="flex items-center gap-2 text-xs text-brand-midnight/50">
                {order.paymentMethod === "cod" ? (
                  <Banknote className="size-4" />
                ) : (
                  <CreditCard className="size-4" />
                )}
                {order.paymentMethod === "cod" ? "الدفع عند الاستلام" : "دفع إلكتروني (تجريبي)"}
              </p>
              {order.notes && (
                <p className="rounded-xl bg-brand-ivory p-3 text-xs leading-relaxed text-brand-midnight/65">
                  <strong className="text-brand-midnight">ملاحظة العميل: </strong>
                  {order.notes}
                </p>
              )}
            </div>
            <button
              onClick={() => navigate({ page: "admin-customer", id: order.customerId })}
              className="mt-4 w-full rounded-xl border border-brand-royal/20 py-2.5 text-xs font-extrabold text-brand-royal transition-colors hover:border-brand-gold hover:text-brand-darkgold"
            >
              عرض ملف العميل الكامل
            </button>
          </section>

          {/* ملاحظات داخلية */}
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-brand-midnight">
              <StickyNote className="size-5 text-brand-darkgold" />
              ملاحظات داخلية
            </h3>
            <textarea
              rows={3}
              value={notesValue}
              onChange={(e) => {
                setNotes(e.target.value);
                setSaveNotes(true);
              }}
              placeholder="ملاحظات للفريق فقط — لا تظهر للعميل..."
              className="input-luxe w-full resize-none rounded-xl border border-brand-royal/20 px-4 py-3 text-sm leading-relaxed focus-visible:outline-none"
            />
            {saveNotes && (
              <button
                onClick={() => {
                  updateOrder.mutate(
                    { internalNotes: notesValue },
                    { onSuccess: () => setSaveNotes(false) }
                  );
                }}
                disabled={updateOrder.isPending}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-royal py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-brand-royal-deep disabled:opacity-60"
              >
                <Save className="size-4" />
                {updateOrder.isPending ? "جاري الحفظ..." : "حفظ الملاحظات"}
              </button>
            )}
          </section>

          {/* إجراءات خاصة */}
          {order.status !== "cancelled" && order.status !== "returned" && (
            <section className="flex flex-col gap-2.5">
              <button
                onClick={() => setConfirm({ status: "cancelled", label: "إلغاء الطلب" })}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#b3413b]/30 py-3 text-sm font-extrabold text-[#b3413b] transition-colors hover:bg-[#b3413b]/8"
              >
                <Ban className="size-4.5" />
                إلغاء الطلب
              </button>
              <button
                onClick={() => setConfirm({ status: "returned", label: "تسجيل مرتجع" })}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-orange-600/30 py-3 text-sm font-extrabold text-orange-700 transition-colors hover:bg-orange-600/8"
              >
                <RotateCcw className="size-4.5" />
                تسجيل مرتجع
              </button>
            </section>
          )}
        </div>
      </div>

      {/* تأكيد تغيير الحالة */}
      <ConfirmDialog
        open={!!confirm}
        title={`تغيير الحالة إلى «${confirm?.label ?? ""}»؟`}
        description={
          confirm?.status === "cancelled"
            ? "سيتم إلغاء الطلب، واسترجاع المخزون إذا كان قد خُصم."
            : confirm?.status === "returned"
              ? "سيتم تسجيل المرتجع واسترجاع الكميات للمخزون وتحويل الدفع إلى «مسترد»."
              : "سيتم تحديث حالة الطلب وتسجيل الخطوة في سجل الطلب."
        }
        confirmLabel="تأكيد التغيير"
        loading={updateOrder.isPending}
        onConfirm={() =>
          confirm && updateOrder.mutate({ status: confirm.status })
        }
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}

function Row({
  label,
  value,
  bold,
  muted,
  tone,
}: {
  label: string;
  value: string;
  bold?: boolean;
  muted?: boolean;
  tone?: "emerald";
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className={cn("text-brand-midnight/60", muted && "text-brand-midnight/40")}>{label}</dt>
      <dd
        className={cn(
          "num font-bold",
          bold && "text-lg font-extrabold text-brand-royal",
          tone === "emerald" && "text-emerald-700",
          muted && "text-brand-midnight/45"
        )}
      >
        {value}
      </dd>
    </div>
  );
}
