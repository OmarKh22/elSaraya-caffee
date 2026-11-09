"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, TrendingDown, TrendingUp } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { orderStatusColors, orderStatusLabels } from "../types";

/* ============ بطاقة مؤشر ============ */

export function StatCard({
  title,
  value,
  change,
  icon,
  tone = "royal",
  hint,
}: {
  title: string;
  value: string;
  change?: number | null;
  icon: React.ReactNode;
  tone?: "royal" | "gold" | "emerald" | "rose" | "midnight";
  hint?: string;
}) {
  const tones = {
    royal: "from-brand-royal/12 to-transparent text-brand-royal",
    gold: "from-brand-gold/20 to-transparent text-brand-darkgold",
    emerald: "from-emerald-500/12 to-transparent text-emerald-700",
    rose: "from-[#b3413b]/12 to-transparent text-[#b3413b]",
    midnight: "from-brand-midnight/10 to-transparent text-brand-midnight",
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-brand-royal/10 bg-white p-5 shadow-[0_6px_20px_-12px_rgb(23_31_80/0.25)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-brand-midnight/55">{title}</p>
          <p className="num mt-2 text-2xl font-extrabold text-brand-midnight">{value}</p>
          {(change !== null && change !== undefined) && (
            <span
              className={cn(
                "mt-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold",
                change >= 0 ? "bg-emerald-600/10 text-emerald-700" : "bg-[#b3413b]/10 text-[#b3413b]"
              )}
            >
              {change >= 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
              <span className="num">
                {change >= 0 ? "+" : ""}
                {formatNumber(change)}٪
              </span>
              <span className="font-medium text-brand-midnight/45">عن الفترة السابقة</span>
            </span>
          )}
          {hint && <p className="mt-1.5 text-[11px] text-brand-midnight/45">{hint}</p>}
        </div>
        <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br", tones[tone])}>
          {icon}
        </span>
      </div>
    </motion.div>
  );
}

/* ============ شارة الحالة ============ */

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold",
        orderStatusColors[status] ?? "bg-brand-royal/10 text-brand-royal border-brand-royal/30"
      )}
    >
      {orderStatusLabels[status] ?? status}
    </span>
  );
}

/* ============ جدول بيانات عام ============ */

export interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  align?: "start" | "center" | "end";
  render?: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  className?: string;
}

export function DataTable<T extends { id?: string }>({
  columns,
  rows,
  loading = false,
  emptyText = "لا توجد بيانات لعرضها",
  emptyAction,
  page,
  pageCount,
  total,
  onPage,
  sort,
  onSort,
  rowKey,
}: {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  emptyText?: string;
  emptyAction?: React.ReactNode;
  page?: number;
  pageCount?: number;
  total?: number;
  onPage?: (page: number) => void;
  sort?: { key: string; dir: "asc" | "desc" };
  onSort?: (key: string) => void;
  rowKey?: (row: T, index: number) => string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-brand-royal/10 bg-white shadow-[0_6px_20px_-14px_rgb(23_31_80/0.3)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-start text-sm">
          <thead>
            <tr className="border-b border-brand-royal/10 bg-brand-ivory/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3.5 text-xs font-extrabold text-brand-midnight/70",
                    col.align === "center" && "text-center",
                    col.align === "end" && "text-end",
                    col.sortable && "cursor-pointer select-none hover:text-brand-royal",
                    col.className
                  )}
                  onClick={col.sortable && onSort ? () => onSort(col.key) : undefined}
                  aria-sort={
                    sort?.key === col.key ? (sort.dir === "asc" ? "ascending" : "descending") : undefined
                  }
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && (
                      <span className={cn("text-[9px]", sort?.key === col.key ? "text-brand-gold" : "text-brand-midnight/30")}>
                        {sort?.key === col.key ? (sort.dir === "asc" ? "▲" : "▼") : "⇅"}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-b border-brand-royal/5 last:border-0">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <span className="block h-4 animate-pulse rounded bg-brand-royal/8" />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
                    <span className="grid size-14 place-items-center rounded-full bg-brand-royal/6 text-brand-royal">
                      <Inbox className="size-7" strokeWidth={1.4} />
                    </span>
                    <p className="text-sm font-bold text-brand-midnight/60">{emptyText}</p>
                    {emptyAction}
                  </div>
                </td>
              </tr>
            ) : (
              rows.map((row, i) => (
                <tr
                  key={rowKey ? rowKey(row, i) : (row.id ?? String(i))}
                  className="border-b border-brand-royal/5 transition-colors last:border-0 hover:bg-brand-gold/4"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        "px-4 py-3 align-middle text-brand-midnight/80",
                        col.align === "center" && "text-center",
                        col.align === "end" && "text-end"
                      )}
                    >
                      {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? "")}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ترقيم الصفحات */}
      {page !== undefined && pageCount !== undefined && pageCount > 1 && (
        <div className="flex items-center justify-between border-t border-brand-royal/10 bg-brand-ivory/40 px-4 py-3">
          <p className="text-xs font-semibold text-brand-midnight/55">
            إجمالي النتائج: <span className="num">{formatNumber(total ?? 0)}</span>
          </p>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onPage?.(page - 1)}
              disabled={page <= 1}
              aria-label="الصفحة السابقة"
              className="grid size-8 place-items-center rounded-lg border border-brand-royal/15 text-brand-royal transition-colors hover:border-brand-gold disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>
            <span className="num rounded-lg bg-brand-royal/8 px-3 py-1 text-xs font-extrabold text-brand-royal">
              {formatNumber(page)} / {formatNumber(pageCount)}
            </span>
            <button
              onClick={() => onPage?.(page + 1)}
              disabled={page >= pageCount}
              aria-label="الصفحة التالية"
              className="grid size-8 place-items-center rounded-lg border border-brand-royal/15 text-brand-royal transition-colors hover:border-brand-gold disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============ حوار تأكيد ============ */

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "تأكيد",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] grid place-items-center bg-brand-midnight/60 p-4 backdrop-blur-sm"
          onClick={onCancel}
          role="alertdialog"
          aria-modal="true"
          aria-label={title}
        >
          <motion.div
            initial={{ scale: 0.92, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-luxe"
            onClick={(e) => e.stopPropagation()}
          >
            <span
              className={cn(
                "grid size-12 place-items-center rounded-2xl",
                danger ? "bg-[#b3413b]/10 text-[#b3413b]" : "bg-brand-gold/15 text-brand-darkgold"
              )}
            >
              <AlertTriangle className="size-6" strokeWidth={1.7} />
            </span>
            <h3 className="mt-4 font-display text-lg font-bold text-brand-midnight">{title}</h3>
            {description && (
              <p className="mt-2 text-sm leading-relaxed text-brand-midnight/65">{description}</p>
            )}
            <div className="mt-6 flex gap-3">
              <button
                onClick={onCancel}
                className="flex-1 rounded-xl border-2 border-brand-royal/15 py-2.5 text-sm font-bold text-brand-midnight/70 transition-colors hover:border-brand-royal/40"
              >
                إلغاء
              </button>
              <button
                onClick={onConfirm}
                disabled={loading}
                className={cn(
                  "flex-1 rounded-xl py-2.5 text-sm font-extrabold text-white transition-all disabled:opacity-60",
                  danger ? "bg-[#b3413b] hover:brightness-110" : "bg-brand-royal hover:bg-brand-royal-deep"
                )}
              >
                {loading ? "جاري التنفيذ..." : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ============ حالة فارغة ============ */

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-brand-royal/20 bg-white px-6 py-14 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-brand-royal/6 text-brand-royal">
        <Inbox className="size-8" strokeWidth={1.3} />
      </span>
      <h3 className="font-display text-xl font-bold text-brand-midnight">{title}</h3>
      {description && <p className="max-w-sm text-sm leading-relaxed text-brand-midnight/55">{description}</p>}
      {action}
    </div>
  );
}

/* ============ عنوان صفحة مع مسار ============ */

export function PageHeader({
  title,
  breadcrumb,
  action,
}: {
  title: string;
  breadcrumb?: string[];
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {breadcrumb && breadcrumb.length > 0 && (
          <nav aria-label="مسار التنقل" className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold text-brand-midnight/45">
            {breadcrumb.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <ChevronLeft className="size-3" />}
                {crumb}
              </span>
            ))}
          </nav>
        )}
        <h1 className="font-display text-2xl font-bold text-brand-midnight lg:text-3xl">{title}</h1>
      </div>
      {action}
    </div>
  );
}
