"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  PackageX,
  Receipt,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api";
import { EmptyState, PageHeader } from "../components/ui";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const typeMeta: Record<string, { icon: React.ReactNode; tone: string; label: string }> = {
  order: { icon: <Receipt className="size-5" />, tone: "bg-brand-gold/15 text-brand-darkgold", label: "طلبات" },
  stock: { icon: <PackageX className="size-5" />, tone: "bg-[#b3413b]/10 text-[#b3413b]", label: "مخزون" },
  payment: { icon: <Wallet className="size-5" />, tone: "bg-emerald-600/10 text-emerald-700", label: "مدفوعات" },
  alert: { icon: <AlertTriangle className="size-5" />, tone: "bg-amber-500/12 text-amber-700", label: "تنبيهات" },
};

export function NotificationsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "notifications"],
    queryFn: () => adminApi.notifications.list(),
  });

  const markAll = useMutation({
    mutationFn: () => adminApi.notifications.markRead({ all: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
      toast.success("تم تعليم جميع الإشعارات كمقروءة");
    },
  });

  const markOne = useMutation({
    mutationFn: (id: string) => adminApi.notifications.markRead({ id }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] }),
  });

  const items = data?.items ?? [];
  const unread = items.filter((n) => !n.read).length;

  return (
    <div>
      <PageHeader
        title="مركز الإشعارات"
        breadcrumb={["لوحة التحكم", "الإشعارات"]}
        action={
          unread > 0 ? (
            <button
              onClick={() => markAll.mutate()}
              disabled={markAll.isPending}
              className="flex items-center gap-2 rounded-xl border border-brand-royal/20 bg-white px-5 py-2.5 text-sm font-extrabold text-brand-royal transition-colors hover:border-brand-gold"
            >
              <CheckCheck className="size-4.5" />
              تعليم الكل كمقروء
            </button>
          ) : undefined
        }
      />

      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title="لا إشعارات بعد"
          description="ستظهر هنا تنبيهات الطلبات الجديدة والمخزون المنخفض والمدفوعات فور حدوثها."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((n) => {
            const meta = typeMeta[n.type] ?? typeMeta.alert;
            return (
              <button
                key={n.id}
                onClick={() => {
                  if (!n.read) markOne.mutate(n.id);
                  if (n.link) window.location.hash = n.link.replace("#", "");
                }}
                className={cn(
                  "flex items-start gap-4 rounded-2xl border bg-white p-5 text-start shadow-[0_6px_20px_-14px_rgb(23_31_80/0.25)] transition-all hover:border-brand-gold/50",
                  n.read ? "border-brand-royal/8" : "border-brand-gold/40 bg-brand-gold/4"
                )}
              >
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", meta.tone)}>
                  {meta.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-extrabold text-brand-midnight">{n.title}</p>
                    <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-extrabold", meta.tone)}>
                      {meta.label}
                    </span>
                    {!n.read && (
                      <span className="flex items-center gap-1 text-[10px] font-extrabold text-brand-darkgold">
                        <Bell className="size-3" />
                        جديد
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-brand-midnight/65">{n.body}</p>
                  <p className="num mt-1.5 text-[11px] text-brand-midnight/40">
                    {new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeStyle: "short" }).format(
                      new Date(n.createdAt)
                    )}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {items.length > 0 && (
        <p className="mt-4 text-center text-xs text-brand-midnight/45">
          <span className="num">{formatNumber(unread)}</span> إشعار غير مقروء من إجمالي{" "}
          <span className="num">{formatNumber(items.length)}</span>
        </p>
      )}
    </div>
  );
}
