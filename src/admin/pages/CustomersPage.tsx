"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Eye, Phone, User } from "lucide-react";
import { adminApi } from "../api";
import { DataTable, PageHeader, type Column } from "../components/ui";
import type { AdminCustomerRow } from "../types";
import { formatEGP, formatNumber } from "@/lib/format";
import { navigate } from "@/hooks/useHashRoute";

export function CustomersPage() {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "customers", { q, page }],
    queryFn: () => adminApi.customers.list({ q, page, pageSize: 10 }),
  });

  const columns: Column<AdminCustomerRow>[] = [
    {
      key: "name",
      label: "العميل",
      render: (c) => (
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-royal to-brand-royal-deep text-sm font-extrabold text-white">
            {c.name[0]}
          </span>
          <div>
            <p className="font-bold text-brand-midnight">{c.name}</p>
            <p className="text-[11px] text-brand-midnight/50">{c.governorate}{c.area ? ` — ${c.area}` : ""}</p>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      label: "رقم الهاتف",
      render: (c) => (
        <a href={`tel:${c.phone}`} className="num text-sm font-bold text-brand-royal hover:underline" dir="ltr">
          {c.phone}
        </a>
      ),
      align: "center",
    },
    {
      key: "ordersCount",
      label: "عدد الطلبات",
      render: (c) => <span className="num font-extrabold">{formatNumber(c.ordersCount)}</span>,
      align: "center",
      sortable: true,
    },
    {
      key: "totalSpent",
      label: "إجمالي المشتريات",
      render: (c) => (
        <span className="num font-extrabold text-brand-royal">{formatEGP(c.totalSpent)}</span>
      ),
      align: "center",
      sortable: true,
    },
    {
      key: "avgOrder",
      label: "متوسط الطلب",
      render: (c) => <span className="num text-sm">{formatEGP(c.avgOrder)}</span>,
      align: "center",
    },
    {
      key: "lastOrderAt",
      label: "آخر طلب",
      render: (c) =>
        c.lastOrderAt ? (
          <span className="num text-xs text-brand-midnight/60">
            {new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(c.lastOrderAt))}
          </span>
        ) : (
          "—"
        ),
      align: "center",
    },
    {
      key: "actions",
      label: "",
      align: "center",
      render: (c) => (
        <button
          onClick={() => navigate({ page: "admin-customer", id: c.id })}
          aria-label={`ملف ${c.name}`}
          title="عرض الملف"
          className="grid size-8 place-items-center rounded-lg bg-brand-royal/8 text-brand-royal transition-colors hover:bg-brand-royal hover:text-white"
        >
          <Eye className="size-4" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="العملاء" breadcrumb={["لوحة التحكم", "العملاء"]} />

      <div className="mb-5 rounded-2xl border border-brand-royal/10 bg-white p-4 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.2)]">
        <div className="relative">
          <User className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-brand-midnight/35" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="ابحث بالاسم أو رقم الهاتف..."
            aria-label="بحث في العملاء"
            className="input-luxe w-full rounded-xl border border-brand-royal/15 py-2.5 pr-11 pl-4 text-sm focus-visible:outline-none sm:max-w-md"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        loading={isLoading}
        emptyText="لا عملاء مطابقون للبحث"
        page={data?.page}
        pageCount={data?.pageCount}
        total={data?.total}
        onPage={setPage}
      />

      <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-brand-midnight/45">
        <Phone className="size-3.5" />
        بيانات العملاء تُعرض فقط للمستخدمين المخوّلين — وتُحفظ في قاعدة بيانات المتجر ولا تُشارك مع أي طرف خارجي.
      </p>
    </div>
  );
}
