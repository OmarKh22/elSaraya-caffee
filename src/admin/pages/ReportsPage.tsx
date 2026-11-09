"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Coins, Download, FileSpreadsheet, Printer, Receipt, TrendingUp, Users } from "lucide-react";
import { adminApi } from "../api";
import { PageHeader, StatCard } from "../components/ui";
import { formatEGP, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/** تصدير CSV بترميز UTF-8 مع BOM — يفتح مباشرة في Excel بالعربية */
function exportCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escape = (v: string | number) => {
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const csv = [headers.map(escape).join(","), ...rows.map((r) => r.map(escape).join(","))].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const dateStr = (d: Date) => d.toISOString().slice(0, 10);

export function ReportsPage() {
  const today = new Date();
  const monthAgo = new Date(today.getTime() - 29 * 24 * 3600 * 1000);
  const [from, setFrom] = useState(dateStr(monthAgo));
  const [to, setTo] = useState(dateStr(today));
  const [productFilter, setProductFilter] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "reports", from, to],
    queryFn: () => adminApi.reports(from, to),
  });

  const s = data?.salesSummary;
  const ca = data?.customerAnalytics;
  const oa = data?.orderAnalytics;

  const filteredProducts = useMemo(
    () =>
      (data?.productPerformance ?? []).filter(
        (p) => !productFilter || p.name.includes(productFilter) || p.category.includes(productFilter)
      ),
    [data, productFilter]
  );

  const periodLabel = `${new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(from))} — ${new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(to))}`;

  return (
    <div className="print-area">
      <PageHeader
        title="التقارير والتحليلات"
        breadcrumb={["لوحة التحكم", "التقارير"]}
        action={
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              onClick={() => {
                if (!data) return;
                exportCSV(
                  `تقرير-المبيعات-${from}-الى-${to}`,
                  ["البيان", "القيمة (ج.م)"],
                  [
                    ["إجمالي المبيعات", s?.sales ?? 0],
                    ["المبالغ المحصلة فعلياً", s?.collected ?? 0],
                    ["إجمالي الخصومات", s?.discountsTotal ?? 0],
                    ["إجمالي تكاليف التوصيل", s?.deliveryFeesTotal ?? 0],
                    ["تكلفة البضاعة المباعة", s?.cogs ?? 0],
                    ["الربح الإجمالي", s?.grossProfit ?? 0],
                    ["عدد الطلبات", s?.ordersCount ?? 0],
                    ["الطلبات الصحيحة", s?.validOrdersCount ?? 0],
                    ["متوسط قيمة الطلب", s?.aov ?? 0],
                  ]
                );
              }}
              className="flex items-center gap-1.5 rounded-xl border border-brand-royal/20 bg-white px-4 py-2 text-sm font-bold text-brand-royal transition-colors hover:border-brand-gold"
            >
              <FileSpreadsheet className="size-4" />
              تصدير Excel/CSV
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded-xl bg-brand-royal px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-royal-deep"
            >
              <Printer className="size-4" />
              حفظ PDF / طباعة
            </button>
          </div>
        }
      />

      {/* الفترة */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-2xl border border-brand-royal/10 bg-white p-4 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.2)] print:hidden">
        <span className="text-xs font-extrabold text-brand-midnight/60">فترة التقرير:</span>
        <input
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          aria-label="من تاريخ"
          className="input-luxe num rounded-xl border border-brand-royal/15 px-3 py-2 text-sm focus-visible:outline-none"
        />
        <span className="text-xs font-bold text-brand-midnight/40">إلى</span>
        <input
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          aria-label="إلى تاريخ"
          className="input-luxe num rounded-xl border border-brand-royal/15 px-3 py-2 text-sm focus-visible:outline-none"
        />
        <div className="flex-1" />
        <div className="flex gap-1.5">
          {[
            { label: "٧ أيام", days: 7 },
            { label: "٣٠ يوماً", days: 30 },
            { label: "٩٠ يوماً", days: 90 },
            { label: "سنة", days: 365 },
          ].map((preset) => (
            <button
              key={preset.days}
              onClick={() => {
                setFrom(dateStr(new Date(Date.now() - (preset.days - 1) * 24 * 3600 * 1000)));
                setTo(dateStr(new Date()));
              }}
              className="rounded-lg border border-brand-royal/15 px-3 py-1.5 text-xs font-bold text-brand-midnight/60 transition-colors hover:border-brand-gold hover:text-brand-darkgold"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* رأس الطباعة */}
      <div className="mb-6 hidden text-center print:block">
        <h1 className="font-display text-2xl font-bold">بن السرايا — تقرير الأعمال</h1>
        <p className="mt-1 text-sm">الفترة: {periodLabel}</p>
      </div>

      {/* ملخص المبيعات والأرباح */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="إجمالي المبيعات" value={isLoading ? "…" : formatEGP(s?.sales ?? 0)} icon={<Coins className="size-5" />} tone="gold" />
        <StatCard title="المحصّل فعلياً" value={isLoading ? "…" : formatEGP(s?.collected ?? 0)} icon={<Receipt className="size-5" />} tone="royal" hint="طلبات مدفوعة فقط" />
        <StatCard title="الربح الإجمالي" value={isLoading ? "…" : formatEGP(s?.grossProfit ?? 0)} icon={<TrendingUp className="size-5" />} tone="emerald" hint="المبيعات − تكلفة البضاعة" />
        <StatCard title="متوسط قيمة الطلب" value={isLoading ? "…" : formatEGP(s?.aov ?? 0)} icon={<Users className="size-5" />} tone="midnight" />
      </div>

      {/* تفصيل الربحية */}
      <section className="mt-6 rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
        <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">
          تفصيل الإيرادات والأرباح
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <tbody>
              {[
                ["إجمالي المبيعات (قبل التوصيل)", s?.sales ?? 0, "text-brand-midnight"],
                ["(−) إجمالي الخصومات", -(s?.discountsTotal ?? 0), "text-brand-midnight/70"],
                ["(+) رسوم التوصيل المحصلة", s?.deliveryFeesTotal ?? 0, "text-brand-midnight/70"],
                ["(−) تكلفة البضاعة المباعة", -(s?.cogs ?? 0), "text-brand-midnight/70"],
                ["= الربح الإجمالي", s?.grossProfit ?? 0, "text-emerald-700 font-extrabold"],
                ["(−) المصاريف التشغيلية", "غير مُسجلة", "text-amber-700"],
                ["= صافي الربح", "يتطلب تسجيل المصاريف أولاً", "text-amber-700"],
              ].map(([label, value, tone], i) => (
                <tr key={i} className={cn("border-b border-brand-royal/5 last:border-0", i === 4 && "border-t-2 border-dashed border-brand-royal/20")}>
                  <td className="py-2.5 font-bold text-brand-midnight/75">{label as string}</td>
                  <td className={cn("num py-2.5 text-end font-extrabold", tone as string)}>
                    {typeof value === "number" ? formatEGP(value) : (value as string)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 rounded-xl bg-amber-500/8 px-4 py-3 text-xs leading-relaxed text-amber-800">
          ملاحظة منهجية: لا يُحسب صافي الربح الفعلي لأن المصاريف التشغيلية (إيجار، رواتب،
          تسويق، تغليف) غير مُسجلة في النظام بعد. الأرقام المعروضة أعلاه محسوبة من بيانات
          الطلبات الفعلية.
        </p>
      </section>

      {/* اتجاه المبيعات */}
      <section className="mt-5 rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
        <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">
          اتجاه المبيعات اليومية
        </h3>
        <div className="h-64" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={oa?.dailyTrend ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#29377F12" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6b6a75" }} tickLine={false} axisLine={{ stroke: "#29377F20" }} />
              <YAxis tick={{ fontSize: 11, fill: "#6b6a75" }} tickLine={false} axisLine={false} width={48} />
              <Tooltip
                contentStyle={{ direction: "rtl", borderRadius: 12, fontSize: 12 }}
                formatter={(value: number) => [formatEGP(value), "المبيعات"]}
              />
              <Line type="monotone" dataKey="sales" stroke="#29377F" strokeWidth={2.4} dot={false} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        {/* أداء المنتجات */}
        <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-lg font-bold text-brand-midnight">أداء المنتجات</h3>
            <div className="flex gap-2 print:hidden">
              <input
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                placeholder="تصفية..."
                aria-label="تصفية المنتجات"
                className="input-luxe w-32 rounded-lg border border-brand-royal/15 px-3 py-1.5 text-xs focus-visible:outline-none"
              />
              <button
                onClick={() =>
                  exportCSV(
                    `اداء-المنتجات-${from}-الى-${to}`,
                    ["المنتج", "التصنيف", "الكمية المبيعة", "الإيرادات", "التكلفة", "الربح الإجمالي"],
                    filteredProducts.map((p) => [p.name, p.category, p.qty, p.revenue, p.cost, p.grossProfit])
                  )
                }
                className="flex items-center gap-1 rounded-lg border border-brand-royal/15 px-2.5 py-1.5 text-xs font-bold text-brand-royal transition-colors hover:border-brand-gold"
              >
                <Download className="size-3.5" />
                CSV
              </button>
            </div>
          </div>
          <div className="scrollbar-thin max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-white">
                <tr className="border-b-2 border-brand-royal/10 text-xs font-extrabold text-brand-midnight/55">
                  <th className="pb-2.5 text-start">المنتج</th>
                  <th className="pb-2.5 text-center">كمية</th>
                  <th className="pb-2.5 text-center">إيراد</th>
                  <th className="pb-2.5 text-end">ربح</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.name} className="border-b border-brand-royal/5 last:border-0">
                    <td className="py-2.5">
                      <p className="font-bold text-brand-midnight">{p.name}</p>
                      <p className="text-[10.5px] text-brand-midnight/45">{p.category}</p>
                    </td>
                    <td className="num py-2.5 text-center font-extrabold">{formatNumber(p.qty)}</td>
                    <td className="num py-2.5 text-center">{formatEGP(p.revenue)}</td>
                    <td className={cn("num py-2.5 text-end font-extrabold", p.grossProfit >= 0 ? "text-emerald-700" : "text-[#b3413b]")}>
                      {formatEGP(p.grossProfit)}
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && !isLoading && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-sm text-brand-midnight/45">
                      لا مبيعات في هذه الفترة
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* العملاء + الطلبات */}
        <div className="flex flex-col gap-5">
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">تحليلات العملاء</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <MiniStat label="إجمالي العملاء" value={formatNumber(ca?.totalCustomers ?? 0)} />
              <MiniStat label="عملاء نشطون بالفترة" value={formatNumber(ca?.activeInPeriod ?? 0)} />
              <MiniStat label="عملاء جدد" value={formatNumber(ca?.newInPeriod ?? 0)} />
              <MiniStat label="عملاء متكررون" value={formatNumber(ca?.returningInPeriod ?? 0)} />
              <MiniStat label="معدل تكرار الشراء" value={`٪${formatNumber(ca?.repeatRate ?? 0)}`} />
              <MiniStat label="متوسط إنفاق العميل" value={formatEGP(ca?.avgSpend ?? 0)} />
            </div>
            <div className="mt-4">
              <p className="mb-2 text-xs font-extrabold text-brand-midnight/55">أفضل العملاء بالفترة</p>
              <div className="flex flex-col gap-1.5">
                {(ca?.topCustomers ?? []).slice(0, 5).map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between rounded-lg bg-brand-ivory/70 px-3 py-2 text-sm">
                    <span className="font-bold text-brand-midnight">
                      {formatNumber(i + 1)}. {c.name}
                    </span>
                    <span className="num text-xs font-extrabold text-brand-royal">
                      {formatEGP(c.spent)} · {formatNumber(c.orders)} طلب
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">تحليلات الطلبات</h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <MiniStat label="تم التسليم" value={formatNumber(oa?.delivered ?? 0)} />
              <MiniStat label="ملغاة" value={formatNumber(oa?.cancelled ?? 0)} />
              <MiniStat label="مرتجعة" value={formatNumber(oa?.returned ?? 0)} />
              <MiniStat label="متوسط الطلب" value={formatEGP(oa?.aov ?? 0)} />
            </div>
            <div className="mt-4 h-40" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={oa?.byStatus ?? []}>
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#6b6a75" }} tickLine={false} axisLine={{ stroke: "#29377F20" }} interval={0} angle={-18} textAnchor="end" height={44} />
                  <YAxis tick={{ fontSize: 10, fill: "#6b6a75" }} tickLine={false} axisLine={false} allowDecimals={false} width={26} />
                  <Tooltip contentStyle={{ direction: "rtl", borderRadius: 12, fontSize: 12 }} formatter={(v: number) => [formatNumber(v), "عدد الطلبات"]} />
                  <Bar dataKey="count" fill="#C5A04A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              {(oa?.byPayment ?? []).map((p) => (
                <span key={p.method} className="rounded-full bg-brand-royal/6 px-3 py-1 font-bold text-brand-royal">
                  {p.label}: <span className="num">{formatNumber(p.count)}</span> طلب · {formatEGP(p.total)}
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-brand-ivory/70 p-3 text-center">
      <p className="num text-sm font-extrabold text-brand-midnight">{value}</p>
      <p className="mt-0.5 text-[10px] font-bold text-brand-midnight/50">{label}</p>
    </div>
  );
}
