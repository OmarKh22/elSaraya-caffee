"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Coins, MapPin, Phone, Receipt, User } from "lucide-react";
import { adminApi } from "../api";
import { PageHeader, StatusBadge } from "../components/ui";
import { formatEGP, formatNumber } from "@/lib/format";
import { navigate } from "@/hooks/useHashRoute";

export function CustomerDetailsPage({ customerId }: { customerId: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "customer", customerId],
    queryFn: () => adminApi.customers.get(customerId),
  });

  if (isLoading || !data) {
    return (
      <div className="grid h-72 place-items-center">
        <span className="size-10 animate-spin rounded-full border-4 border-brand-royal/20 border-t-brand-royal" />
      </div>
    );
  }

  const c = data.customer;

  return (
    <div>
      <PageHeader
        title={c.name}
        breadcrumb={["لوحة التحكم", "العملاء", c.name]}
        action={
          <button
            onClick={() => navigate({ page: "admin-customers" })}
            className="flex items-center gap-1.5 rounded-xl border border-brand-royal/20 bg-white px-4 py-2 text-sm font-bold text-brand-royal transition-colors hover:border-brand-gold"
          >
            <ArrowLeft className="size-4" />
            رجوع للعملاء
          </button>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[340px_1fr]">
        {/* الملف */}
        <div className="flex flex-col gap-5">
          <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 text-center shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-gradient-to-br from-brand-royal to-brand-midnight font-display text-3xl font-bold text-white">
              {c.name[0]}
            </span>
            <h3 className="mt-4 font-display text-xl font-bold text-brand-midnight">{c.name}</h3>
            <p className="mt-1 text-xs text-brand-midnight/50">
              عميل منذ{" "}
              <span className="num">
                {new Intl.DateTimeFormat("ar-EG", { dateStyle: "long" }).format(new Date(c.createdAt))}
              </span>
            </p>
            <div className="mt-5 flex flex-col gap-2.5 text-sm">
              <p className="flex items-center justify-center gap-2">
                <Phone className="size-4 text-brand-royal/60" />
                <a href={`tel:${c.phone}`} className="num font-bold text-brand-royal hover:underline" dir="ltr">
                  {c.phone}
                </a>
              </p>
              <p className="flex items-center justify-center gap-2 text-brand-midnight/65">
                <MapPin className="size-4 text-brand-royal/60" />
                {c.governorate}{c.area ? ` — ${c.area}` : ""}
              </p>
              {c.address && (
                <p className="rounded-xl bg-brand-ivory p-3 text-xs leading-relaxed text-brand-midnight/60">
                  {c.address}
                </p>
              )}
            </div>
          </section>

          <div className="grid grid-cols-3 gap-3">
            <Stat icon={<Receipt className="size-4" />} label="الطلبات" value={formatNumber(c.ordersCount)} />
            <Stat icon={<Coins className="size-4" />} label="إجمالي الشراء" value={formatEGP(c.totalSpent)} />
            <Stat icon={<User className="size-4" />} label="متوسط الطلب" value={formatEGP(c.avgOrder)} />
          </div>
        </div>

        {/* سجل الطلبات */}
        <section className="rounded-2xl border border-brand-royal/10 bg-white p-6 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
          <h3 className="mb-4 font-display text-lg font-bold text-brand-midnight">
            سجل الطلبات
            <span className="num ms-2 rounded-full bg-brand-royal/8 px-2.5 py-0.5 text-xs font-extrabold text-brand-royal">
              {formatNumber(c.orders.length)}
            </span>
          </h3>
          <div className="flex flex-col gap-2.5">
            {c.orders.map((o) => (
              <button
                key={o.id}
                onClick={() => navigate({ page: "admin-order", id: o.id })}
                className="flex items-center justify-between gap-3 rounded-xl border border-brand-royal/8 p-4 text-start transition-all hover:border-brand-gold/50 hover:bg-brand-gold/4"
              >
                <div className="min-w-0">
                  <p className="num text-xs font-extrabold text-brand-royal" dir="ltr">{o.id}</p>
                  <p className="mt-1 truncate text-xs text-brand-midnight/60">
                    {o.itemsSummary.join(" · ")}
                  </p>
                  <p className="num mt-1 text-[10.5px] text-brand-midnight/40">
                    {new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short" }).format(
                      new Date(o.createdAt)
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className="num text-sm font-extrabold text-brand-midnight">{formatEGP(o.total)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </button>
            ))}
            {c.orders.length === 0 && (
              <p className="py-10 text-center text-sm text-brand-midnight/45">
                لا طلبات لهذا العميل بعد
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-brand-royal/10 bg-white p-4 text-center shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)]">
      <span className="grid size-9 place-items-center rounded-xl bg-brand-royal/8 text-brand-royal">{icon}</span>
      <p className="num text-sm font-extrabold text-brand-midnight">{value}</p>
      <p className="text-[10px] font-bold text-brand-midnight/50">{label}</p>
    </div>
  );
}
