"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowLeft,
  Coins,
  Package,
  PackageX,
  Receipt,
  ShoppingBag,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { adminApi } from "../api";
import { PageHeader, StatCard, StatusBadge } from "../components/ui";
import { formatEGP, formatNumber } from "@/lib/format";
import { navigate } from "@/hooks/useHashRoute";
import { cn } from "@/lib/utils";
import { orderStatusLabels } from "../types";

const rangeOptions = [
  { id: "day", label: "اليوم" },
  { id: "week", label: "آخر ٧ أيام" },
  { id: "month", label: "آخر ٣٠ يوماً" },
  { id: "quarter", label: "آخر ٩٠ يوماً" },
  { id: "year", label: "هذا العام" },
];

const statusColors: Record<string, string> = {
  new: "#C5A04A", review: "#D97706", confirmed: "#0284C7", preparing: "#6366F1",
  ready: "#7C3AED", shipped: "#2563EB", delivered: "#059669", cancelled: "#B3413B", returned: "#EA580C",
};

export function DashboardPage() {
  const [range, setRange] = useState("month");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "stats", range],
    queryFn: () => adminApi.stats(range),
  });

  const k = data?.kpis;

  return (
    <div>
      <PageHeader
        title="نظرة عامة على الأعمال"
        breadcrumb={["لوحة التحكم", "الرئيسية"]}
        action={
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-brand-royal/12 bg-white p-1">
            {rangeOptions.map((opt) => (
              <button
                key={opt.id}
                onClick={() => setRange(opt.id)}
                aria-pressed={range === opt.id}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-extrabold transition-all",
                  range === opt.id
                    ? "bg-brand-royal text-white shadow"
                    : "text-brand-midnight/55 hover:text-brand-royal"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      />

      {/* المؤشرات */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="إجمالي المبيعات"
          value={isLoading ? "…" : formatEGP(k?.sales.value ?? 0)}
          change={k?.sales.change}
          icon={<Coins className="size-5" />}
          tone="gold"
        />
        <StatCard
          title="الربح الإجمالي"
          value={isLoading ? "…" : formatEGP(k?.grossProfit.value ?? 0)}
          change={k?.grossProfit.change}
          icon={<TrendingUp className="size-5" />}
          tone="emerald"
          hint="قبل المصاريف التشغيلية"
        />
        <StatCard
          title="عدد الطلبات"
          value={isLoading ? "…" : formatNumber(k?.orders.value ?? 0)}
          change={k?.orders.change}
          icon={<Receipt className="size-5" />}
          tone="royal"
        />
        <StatCard
          title="متوسط قيمة الطلب"
          value={isLoading ? "…" : formatEGP(k?.aov.value ?? 0)}
          change={k?.aov.change}
          icon={<ShoppingBag className="size-5" />}
          tone="midnight"
        />
        <StatCard
          title="المنتجات المنشورة"
          value={isLoading ? "…" : formatNumber(k?.productsCount.value ?? 0)}
          icon={<Package className="size-5" />}
          tone="royal"
        />
        <StatCard
          title="منتجات منخفضة المخزون"
          value={isLoading ? "…" : formatNumber(k?.lowStock.value ?? 0)}
          icon={<AlertTriangle className="size-5" />}
          tone="rose"
        />
        <StatCard
          title="إجمالي العملاء"
          value={isLoading ? "…" : formatNumber(k?.customers.value ?? 0)}
          change={k?.customers.change}
          icon={<Users className="size-5" />}
          tone="midnight"
        />
        <StatCard
          title="طلبات جديدة بانتظارك"
          value={isLoading ? "…" : formatNumber(k?.newOrders.value ?? 0)}
          icon={<UserPlus className="size-5" />}
          tone="gold"
        />
      </div>

      {/* الرسم البياني */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_340px]">
        <div className="rounded-2xl border border-brand-royal/10 bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-brand-midnight">حركة المبيعات</h3>
              <p className="text-xs text-brand-midnight/50">
                المبيعات والربح خلال الفترة المحددة — من بيانات الطلبات الفعلية
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-full bg-brand-royal" />
                المبيعات
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-2.5 rounded-full bg-emerald-600" />
                الربح
              </span>
            </div>
          </div>
          <div className="h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.salesSeries ?? []}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#29377F" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#29377F" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#059669" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#29377F12" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#6b6a75" }}
                  tickLine={false}
                  axisLine={{ stroke: "#29377F20" }}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6b6a75" }}
                  tickLine={false}
                  axisLine={false}
                  width={48}
                />
                <Tooltip
                  contentStyle={{
                    direction: "rtl",
                    borderRadius: 12,
                    border: "1px solid #29377F22",
                    fontFamily: "inherit",
                    fontSize: 12,
                  }}
                  formatter={(value: number, name: string) => [
                    formatEGP(value),
                    name === "sales" ? "المبيعات" : "الربح الإجمالي",
                  ]}
                />
                <Area type="monotone" dataKey="sales" stroke="#29377F" strokeWidth={2.4} fill="url(#salesGrad)" />
                <Area type="monotone" dataKey="profit" stroke="#059669" strokeWidth={2} fill="url(#profitGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* توزيع الحالات */}
        <div className="rounded-2xl border border-brand-royal/10 bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
          <h3 className="font-display text-lg font-bold text-brand-midnight">الطلبات حسب الحالة</h3>
          <p className="text-xs text-brand-midnight/50">خلال الفترة المحددة</p>
          {isLoading ? (
            <div className="h-56 animate-pulse rounded-xl bg-brand-royal/5" />
          ) : (
            <div className="mt-3 h-56" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={(data?.statusDistribution ?? []).map((s) => ({
                      name: s.label,
                      value: s.count,
                      key: s.status,
                    }))}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {(data?.statusDistribution ?? []).map((s) => (
                      <Cell key={s.status} fill={statusColors[s.status] ?? "#29377F"} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ direction: "rtl", borderRadius: 12, fontSize: 12 }}
                    formatter={(value: number) => [`${formatNumber(value)} طلب`, "العدد"]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {(data?.statusDistribution ?? []).slice(0, 6).map((s) => (
              <span key={s.status} className="flex items-center gap-1.5 text-[11px] font-bold text-brand-midnight/65">
                <span className="inline-block size-2 rounded-full" style={{ background: statusColors[s.status] }} />
                {s.label} (<span className="num">{formatNumber(s.count)}</span>)
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* الصف الثاني من العناصر */}
      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {/* أحدث الطلبات */}
        <div className="rounded-2xl border border-brand-royal/10 bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-brand-midnight">أحدث الطلبات</h3>
            <button
              onClick={() => navigate({ page: "admin-orders" })}
              className="flex items-center gap-1 text-xs font-extrabold text-brand-royal hover:text-brand-darkgold"
            >
              الكل
              <ArrowLeft className="size-3.5" />
            </button>
          </div>
          <div className="flex flex-col gap-2.5">
            {(data?.latestOrders ?? []).map((o) => (
              <button
                key={o.id}
                onClick={() => navigate({ page: "admin-order", id: o.id })}
                className="flex items-center justify-between gap-3 rounded-xl border border-brand-royal/8 p-3 text-start transition-colors hover:border-brand-gold/50 hover:bg-brand-gold/4"
              >
                <div className="min-w-0">
                  <p className="num text-xs font-extrabold text-brand-royal" dir="ltr">{o.id}</p>
                  <p className="mt-0.5 truncate text-sm font-bold text-brand-midnight">{o.customerName}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="num text-sm font-extrabold text-brand-midnight">{formatEGP(o.total)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </button>
            ))}
            {!isLoading && (data?.latestOrders ?? []).length === 0 && (
              <p className="py-6 text-center text-sm text-brand-midnight/45">لا طلبات في هذه الفترة</p>
            )}
          </div>
        </div>

        {/* أكثر المنتجات مبيعاً */}
        <div className="rounded-2xl border border-brand-royal/10 bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
          <h3 className="mb-1 font-display text-lg font-bold text-brand-midnight">الأكثر مبيعاً</h3>
          <p className="mb-4 text-xs text-brand-midnight/50">حسب الإيرادات خلال الفترة</p>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(data?.topProducts ?? []).map((p) => ({
                  name: p.name.length > 14 ? p.name.slice(0, 13) + "…" : p.name,
                  revenue: p.revenue,
                  qty: p.qty,
                }))}
                layout="vertical"
                margin={{ left: 8, right: 16 }}
              >
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={110}
                  tick={{ fontSize: 11, fill: "#6b6a75", fontFamily: "inherit" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{ direction: "rtl", borderRadius: 12, fontSize: 12 }}
                  formatter={(value: number) => [formatEGP(value), "الإيرادات"]}
                />
                <Bar dataKey="revenue" fill="#C5A04A" radius={[0, 8, 8, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* المخزون المنخفض + التصنيفات */}
        <div className="flex flex-col gap-5">
          <div className="rounded-2xl border border-[#b3413b]/15 bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-display text-lg font-bold text-brand-midnight">
                <PackageX className="size-5 text-[#b3413b]" />
                مخزون يحتاج انتباهك
              </h3>
              <button
                onClick={() => navigate({ page: "admin-inventory" })}
                className="text-xs font-extrabold text-brand-royal hover:text-brand-darkgold"
              >
                إدارة المخزون
              </button>
            </div>
            <div className="flex flex-col gap-2">
              {(data?.lowStockProducts ?? []).map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between rounded-xl bg-[#b3413b]/5 px-3 py-2.5"
                >
                  <span className="text-sm font-bold text-brand-midnight">{p.name}</span>
                  <span className="num text-xs font-extrabold text-[#b3413b]">
                    {p.quantity <= 0 ? "نفد!" : `${formatNumber(p.quantity)} متبقٍ`}
                  </span>
                </div>
              ))}
              {!isLoading && (data?.lowStockProducts ?? []).length === 0 && (
                <p className="py-4 text-center text-sm text-brand-midnight/45">
                  المخزون في حالة جيدة 👌
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-brand-royal/10 bg-white p-5 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
            <h3 className="mb-3 font-display text-lg font-bold text-brand-midnight">
              أفضل التصنيفات أداءً
            </h3>
            <div className="flex flex-col gap-2.5">
              {(data?.topCategories ?? []).map((c, i) => (
                <div key={c.name}>
                  <div className="mb-1 flex items-center justify-between text-xs font-bold">
                    <span className="text-brand-midnight">
                      {formatNumber(i + 1)}. {c.name}
                    </span>
                    <span className="num text-brand-royal">{formatEGP(c.revenue)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-brand-royal/8">
                    <div
                      className="h-full rounded-full bg-gradient-to-l from-brand-gold to-brand-darkgold"
                      style={{
                        width: `${Math.max(
                          6,
                          (c.revenue / Math.max(1, data?.topCategories?.[0]?.revenue ?? 1)) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ملاحظة الشفافية */}
      <p className="mt-6 rounded-xl border border-dashed border-brand-royal/20 bg-white/70 px-4 py-3 text-center text-xs leading-relaxed text-brand-midnight/55">
        جميع الأرقام محسوبة مباشرة من قاعدة بيانات الطلبات الفعلية. «الربح الإجمالي» =
        المبيعات − تكلفة البضاعة، وقبل خصم المصاريف التشغيلية (غير مُسجلة بعد في النظام).
      </p>
    </div>
  );
}
