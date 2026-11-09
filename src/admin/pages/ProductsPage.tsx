"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, Eye, EyeOff, Package, PackageX, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminApi } from "../api";
import { ConfirmDialog, DataTable, PageHeader, type Column } from "../components/ui";
import type { AdminProduct } from "../types";
import { formatEGP, formatNumber } from "@/lib/format";
import { navigate } from "@/hooks/useHashRoute";
import { cn } from "@/lib/utils";
import { useAdminAuth } from "../store";

const categoryList = [
  { id: "", name: "كل التصنيفات" },
  { id: "turkish", name: "بن تركي" },
  { id: "mawagoj", name: "بن محوج" },
  { id: "plain", name: "بن سادة" },
  { id: "arabic", name: "قهوة عربية" },
  { id: "espresso", name: "قهوة إسبريسو" },
  { id: "accessories", name: "مستلزمات القهوة" },
];

export function ProductsPage() {
  const queryClient = useQueryClient();
  const can = useAdminAuth((s) => s.can);
  const canWrite = can("products:write");

  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [availability, setAvailability] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [bulkAction, setBulkAction] = useState<"publish" | "draft" | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "products", { q, category, status, availability, sort, page }],
    queryFn: () => adminApi.products.list({ q, category, status, availability, sort, page, pageSize: 10 }),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "products"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
  };

  const togglePublish = useMutation({
    mutationFn: (p: AdminProduct) =>
      adminApi.products.update(p.id, { status: p.status === "published" ? "draft" : "published" }),
    onSuccess: (_d, p) => {
      invalidate();
      toast.success(
        p.status === "published"
          ? `تم إخفاء «${p.name}» من المتجر (مسودة)`
          : `تم نشر «${p.name}» على المتجر — ظهر فوراً للعملاء`
      );
    },
    onError: (e) => toast.error(e.message),
  });

  const duplicate = useMutation({
    mutationFn: (id: string) => adminApi.products.duplicate(id),
    onSuccess: () => {
      invalidate();
      toast.success("تم نسخ المنتج كمسودة جديدة");
    },
    onError: (e) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.products.remove(id),
    onSuccess: (res) => {
      invalidate();
      if (res.softDeleted) {
        toast.info("تم إلغاء النشر بدلاً من الحذف", { description: res.message });
      } else {
        toast.success("تم حذف المنتج نهائياً");
      }
      setDeleteTarget(null);
      setSelected(new Set());
    },
    onError: (e) => toast.error(e.message),
  });

  const bulk = useMutation({
    mutationFn: async () => {
      const target = bulkAction === "publish" ? "published" : "draft";
      for (const id of selected) {
        await adminApi.products.update(id, { status: target });
      }
    },
    onSuccess: () => {
      invalidate();
      toast.success(
        bulkAction === "publish"
          ? "تم نشر المنتجات المحددة — ظهرت على المتجر"
          : "تم تحويل المنتجات المحددة لمسودات"
      );
      setSelected(new Set());
      setBulkAction(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const columns: Column<AdminProduct>[] = [
    ...(canWrite
      ? [
          {
            key: "select",
            label: "",
            render: (p: AdminProduct) => (
              <input
                type="checkbox"
                checked={selected.has(p.id)}
                onChange={(e) => {
                  const next = new Set(selected);
                  if (e.target.checked) next.add(p.id);
                  else next.delete(p.id);
                  setSelected(next);
                }}
                aria-label={`تحديد ${p.name}`}
                className="size-4 cursor-pointer accent-brand-royal"
              />
            ),
            className: "w-10",
          } as Column<AdminProduct>,
        ]
      : []),
    {
      key: "product",
      label: "المنتج",
      render: (p) => (
        <div className="flex items-center gap-3">
          { }
          <img src={p.image} alt={p.name} className="size-12 rounded-xl object-cover" loading="lazy" />
          <div className="min-w-0">
            <p className="truncate font-bold text-brand-midnight">{p.name}</p>
            <p className="num text-[11px] text-brand-midnight/45" dir="ltr">{p.sku}</p>
          </div>
        </div>
      ),
    },
    { key: "category", label: "التصنيف", render: (p) => p.category.name, align: "center" },
    {
      key: "basePrice",
      label: "السعر (٢٥٠جم)",
      render: (p) => (
        <div>
          <span className="num font-extrabold text-brand-royal">{formatEGP(p.basePrice)}</span>
          {p.type === "accessory" && <p className="text-[10px] text-brand-midnight/40">للقطعة</p>}
        </div>
      ),
      align: "center",
      sortable: true,
    },
    {
      key: "quantity",
      label: "المخزون",
      render: (p) => {
        const state = p.quantity <= 0 ? "out" : p.quantity <= p.minStock ? "low" : "in";
        return (
          <span
            className={cn(
              "num inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold",
              state === "out" && "bg-[#b3413b]/10 text-[#b3413b]",
              state === "low" && "bg-amber-500/12 text-amber-700",
              state === "in" && "bg-emerald-600/10 text-emerald-700"
            )}
          >
            {state === "out" && <PackageX className="size-3.5" />}
            {formatNumber(p.quantity)}
          </span>
        );
      },
      align: "center",
      sortable: true,
    },
    {
      key: "status",
      label: "الحالة",
      render: (p) => (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-extrabold",
            p.status === "published"
              ? "bg-emerald-600/10 text-emerald-700"
              : "bg-brand-royal/8 text-brand-royal"
          )}
        >
          {p.status === "published" ? "منشور" : "مسودة"}
        </span>
      ),
      align: "center",
    },
    {
      key: "createdAt",
      label: "أُضيف",
      render: (p) => (
        <span className="num text-xs text-brand-midnight/55">
          {new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium" }).format(new Date(p.createdAt))}
        </span>
      ),
      align: "center",
    },
    {
      key: "actions",
      label: "إجراءات",
      align: "center",
      render: (p) => (
        <div className="flex items-center justify-center gap-1">
          {canWrite && (
            <>
              <button
                onClick={() => navigate({ page: "admin-product-edit", id: p.id })}
                aria-label={`تعديل ${p.name}`}
                title="تعديل"
                className="grid size-8 place-items-center rounded-lg text-brand-royal transition-colors hover:bg-brand-royal/10"
              >
                <Pencil className="size-4" />
              </button>
              <button
                onClick={() => togglePublish.mutate(p)}
                aria-label={p.status === "published" ? "إلغاء النشر" : "نشر"}
                title={p.status === "published" ? "إلغاء النشر" : "نشر على المتجر"}
                className="grid size-8 place-items-center rounded-lg text-brand-darkgold transition-colors hover:bg-brand-gold/15"
              >
                {p.status === "published" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button
                onClick={() => duplicate.mutate(p.id)}
                aria-label="نسخ"
                title="نسخ كمسودة"
                className="grid size-8 place-items-center rounded-lg text-brand-midnight/50 transition-colors hover:bg-brand-royal/10"
              >
                <Copy className="size-4" />
              </button>
              <button
                onClick={() => setDeleteTarget(p)}
                aria-label="حذف"
                title="حذف"
                className="grid size-8 place-items-center rounded-lg text-[#b3413b]/70 transition-colors hover:bg-[#b3413b]/10"
              >
                <Trash2 className="size-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="إدارة المنتجات"
        breadcrumb={["لوحة التحكم", "المنتجات"]}
        action={
          canWrite ? (
            <button
              onClick={() => navigate({ page: "admin-product-new" })}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-5 py-2.5 text-sm font-extrabold text-brand-midnight shadow-gold transition-all hover:brightness-110"
            >
              <Plus className="size-4.5" />
              إضافة منتج
            </button>
          ) : undefined
        }
      />

      {/* أدوات التصفية */}
      <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-brand-royal/10 bg-white p-4 shadow-[0_6px_20px_-14px_rgb(23_31_80/0.2)] lg:flex-row lg:items-center">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="ابحث بالاسم أو رمز المنتج..."
          aria-label="بحث في المنتجات"
          className="input-luxe flex-1 rounded-xl border border-brand-royal/15 px-4 py-2.5 text-sm focus-visible:outline-none"
        />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-auto">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="تصفية بالتصنيف"
            className="cursor-pointer rounded-xl border border-brand-royal/15 bg-white px-3 py-2.5 text-xs font-bold text-brand-midnight focus-visible:outline-none"
          >
            {categoryList.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            aria-label="تصفية بحالة النشر"
            className="cursor-pointer rounded-xl border border-brand-royal/15 bg-white px-3 py-2.5 text-xs font-bold text-brand-midnight focus-visible:outline-none"
          >
            <option value="">كل الحالات</option>
            <option value="published">منشور</option>
            <option value="draft">مسودة</option>
          </select>
          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
            aria-label="تصفية بالتوفر"
            className="cursor-pointer rounded-xl border border-brand-royal/15 bg-white px-3 py-2.5 text-xs font-bold text-brand-midnight focus-visible:outline-none"
          >
            <option value="">كل المخزون</option>
            <option value="in">متوفر</option>
            <option value="low">منخفض</option>
            <option value="out">منتهٍ</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="ترتيب"
            className="cursor-pointer rounded-xl border border-brand-royal/15 bg-white px-3 py-2.5 text-xs font-bold text-brand-midnight focus-visible:outline-none"
          >
            <option value="newest">الأحدث إضافة</option>
            <option value="name">الاسم</option>
            <option value="price-asc">السعر تصاعدي</option>
            <option value="price-desc">السعر تنازلي</option>
            <option value="quantity">المخزون الأقل</option>
          </select>
        </div>
      </div>

      {/* إجراءات جماعية */}
      {selected.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-brand-gold/40 bg-brand-gold/8 px-4 py-3">
          <Package className="size-4.5 text-brand-darkgold" />
          <p className="text-sm font-extrabold text-brand-midnight">
            تم تحديد <span className="num">{formatNumber(selected.size)}</span> منتج
          </p>
          <div className="flex-1" />
          <button
            onClick={() => setBulkAction("publish")}
            className="rounded-lg bg-brand-royal px-4 py-2 text-xs font-extrabold text-white transition-colors hover:bg-brand-royal-deep"
          >
            نشر المحدد
          </button>
          <button
            onClick={() => setBulkAction("draft")}
            className="rounded-lg border border-brand-royal/25 px-4 py-2 text-xs font-extrabold text-brand-royal transition-colors hover:border-brand-gold"
          >
            تحويل لمسودة
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="text-xs font-bold text-brand-midnight/50 hover:text-brand-royal"
          >
            إلغاء التحديد
          </button>
        </div>
      )}

      <DataTable
        columns={columns}
        rows={data?.items ?? []}
        loading={isLoading}
        emptyText="لا منتجات مطابقة — جرّب تغيير التصفية أو أضف منتجاً جديداً"
        emptyAction={
          canWrite ? (
            <button
              onClick={() => navigate({ page: "admin-product-new" })}
              className="rounded-xl bg-brand-royal px-5 py-2 text-sm font-bold text-white"
            >
              إضافة منتج جديد
            </button>
          ) : undefined
        }
        page={data?.page}
        pageCount={data?.pageCount}
        total={data?.filtered}
        onPage={setPage}
      />

      {/* تأكيد الحذف */}
      <ConfirmDialog
        open={!!deleteTarget}
        danger
        title={`حذف «${deleteTarget?.name ?? ""}»؟`}
        description="إذا كان المنتج مرتبطاً بطلبات سابقة سيتم إلغاء نشره بدلاً من حذفه حفاظاً على سلامة التقارير."
        confirmLabel="نعم، احذف"
        loading={remove.isPending}
        onConfirm={() => deleteTarget && remove.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* تأكيد الإجراء الجماعي */}
      <ConfirmDialog
        open={!!bulkAction}
        title={bulkAction === "publish" ? "نشر المنتجات المحددة؟" : "تحويل المنتجات المحددة لمسودات؟"}
        description={
          bulkAction === "publish"
            ? "ستظهر المنتجات فوراً للعملاء على الموقع."
            : "ستختفي المنتجات من الموقع العام لكن بياناتها محفوظة."
        }
        confirmLabel="تأكيد"
        loading={bulk.isPending}
        onConfirm={() => bulk.mutate()}
        onCancel={() => setBulkAction(null)}
      />
    </div>
  );
}
