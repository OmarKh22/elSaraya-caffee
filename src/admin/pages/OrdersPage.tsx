"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { adminApi } from "../api";
import { DataTable, PageHeader, StatusBadge, type Column } from "../components/ui";
import type { AdminOrderRow } from "../types";
import { formatEGP, formatNumber } from "@/lib/format";
import { navigate } from "@/hooks/useHashRoute";
import { orderStatusLabels, paymentStatusLabels } from "../types";
import { cn } from "@/lib/utils";

const statusFilters = [
  { id: "", label: "كل الحالات" },
  ...Object.entries(orderStatusLabels).map(([id, label]) => ({ id, label })),
];

export function OrdersPage() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "orders", { q, status, paymentStatus, from, to, page }],
    queryFn: () =>
      adminApi.orders.list({ q, status, paymentStatus, from: from || undefined, to: to || undefined, page, pageSize: 12 }),
  });

  const columns: Column<AdminOrderRow>[] = [
    {
      key: "id",
      label: "رقم الطلب",
      render: (o) => (
        <button
          onClick={() => navigate({ page: "admin-order", id: o.id })}
          className="num font-extrabold text-brand-royal underline-offset-2 transition-colors hover:text-brand-darkgold hover:underline"
          dir="ltr"
        >
          {o.id}
        </button>
      ),
    },
    {
      key: "customer",
      label: "العميل",
      render: (o) => (
        <div>
          <p className="font-bold text-brand-midnight">{o.customerName}</p>
          <p className="num text-[11px] text-brand-midnight/50" dir="ltr">{o.phone}</p>
        </div>
      ),
    },
    {
      key: "products",
      label: "المنتجات",
      render: (o) => (
        <div className="max-w-52">
          <p className="truncate text-xs text-brand-midnight/70">{o.itemsSummary[0] ?? "—"}</p>
          {o.itemCount > 1 && (
            <p className="text-[11px] font-bold text-brand-royal">
              + <span className="num">{formatNumber(o.itemCount - 1)}</span> أصناف أخرى
            </p>
          )}
        </div>
      ),
    },
    {
      key: "total",
      label: "الإجمالي",
      render: (o) => (
        <div>
          <span className="num font-extrabold text-brand-midnight">{formatEGP(o.total)}</span>
          {o.discount > 0 && (
            <p className="text-[10px] font-bold text-emerald-700">
              خصم <span className="num">{formatEGP(o.discount)}</span>
            </p>
          )}
        </div>
      ),
      align: "center",
    },
    {
      key: "payment",
      label: "الدفع",
      render: (o) => (
        <div className="flex flex-col items-center gap-1">
          <span className="text-[11px] font-bold text-brand-midnight/60">
            {o.paymentMethod === "cod" ? "عند الاستلام" : "إلكتروني"}
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[10px] font-extrabold",
              o.paymentStatus === "paid" && "bg-emerald-600/10 text-emerald-700",
              o.paymentStatus === "pending" && "bg-amber-500/12 text-amber-700",
              o.paymentStatus === "refunded" && "bg-orange-600/10 text-orange-700"
            )}
          >
            {paymentStatusLabels[o.paymentStatus]}
          </span>
        </div>
      ),
      align: "center",
    },
    {
      key: "status",
      label: "حالة الطلب",
      render: (o) => <StatusBadge status={o.status} />,
      align: "center",
    },
    {
      key: "createdAt",
      label: "التاريخ",
      render: (o) => (
        <span className="num text-xs text-brand-midnight/60">
          {new Intl.DateTimeFormat("ar-EG", { dateStyle: "short", timeStyle: "short" }).format(new Date(o.createdAt))}
        </span>
      ),
      align: "center",
    },
    {
      key: "actions",
      label: "",
      align: "center",
      render: (o) => (
        <button
          onClick={() => navigate({ page: "admin-order", id: o.id })}
          aria-label={`تفاصيل الطلب ${o.id}`}
          title="عرض التفاصيل"
          className="grid size-8 place-items-center rounded-lg bg-brand-royal/8 text-brand-royal transition-colors hover:bg-brand-royal hover:text-white"
        >
          <Eye className="size-4" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="إدارة الطلبات" breadcrumb={["لوحة التحكم", "الطلبات"]} />

      {/* التصفية */}
      <div className="mb-5 grid gap-3 rounded-2xl border border-brand-royal/10 bg-white p-4 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.2)] sm:grid-cols-2 lg:grid-cols-5">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="رقم الطلب أو الاسم أو الهاتف..."
          aria-label="بحث في الطلبات"
          className="input-luxe rounded-xl border border-brand-royal/15 px-4 py-2.5 text-sm focus-visible:outline-none lg:col-span-2"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="تصفية بالحالة"
          className="cursor-pointer rounded-xl border border-brand-royal/15 bg-white px-3 py-2.5 text-xs font-bold text-brand-midnight focus-visible:outline-none"
        >
          {statusFilters.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>
        <select
          value={paymentStatus}
          onChange={(e) => {
            setPaymentStatus(e.target.value);
            setPage(1);
          }}
          aria-label="تصفية بحالة الدفع"
          className="cursor-pointer rounded-xl border border-brand-royal/15 bg-white px-3 py-2.5 text-xs font-bold text-brand-midnight focus-visible:outline-none"
        >
          <option value="">كل حالات الدفع</option>
          <option value="pending">معلق</option>
          <option value="paid">مدفوع</option>
          <option value="refunded">مسترد</option>
        </select>
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
            aria-label="من تاريخ"
            className="input-luxe num w-full rounded-xl border border-brand-royal/15 px-3 py-2.5 text-xs focus-visible:outline-none"
          />
          <span className="text-xs font-bold text-brand-midnight/40">إلى</span>
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
            aria-label="إلى تاريخ"
            className="input-luxe num w-full rounded-xl border border-brand-royal/15 px-3 py-2.5 text-xs focus-visible:outline-none"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        loading={isLoading}
        emptyText="لا طلبات مطابقة للتصفية الحالية"
        page={data?.page}
        pageCount={data?.pageCount}
        total={data?.total}
        onPage={setPage}
      />
    </div>
  );
}
