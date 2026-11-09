import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/api-helpers";

const VALID_EXCLUDE = ["cancelled", "returned"];

interface Bucket {
  key: string;
  label: string;
  sales: number;
  orders: number;
  profit: number;
}

function pctChange(current: number, previous: number): number | null {
  if (previous === 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 100);
}

const arDay = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" });
const arWeek = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" });
const arMonth = new Intl.DateTimeFormat("ar-EG", { month: "long" });

/** لوحة المؤشرات الرئيسية — كل الأرقام محسوبة من قاعدة البيانات الفعلية */
export async function GET(req: NextRequest) {
  return withAdmin(req, "stats:read", async () => {
    const url = new URL(req.url);
    const range = url.searchParams.get("range") ?? "month";
    const fromParam = url.searchParams.get("from");
    const toParam = url.searchParams.get("to");

    const now = new Date();
    let start: Date;
    if (range === "custom" && fromParam && toParam) {
      start = new Date(`${fromParam}T00:00:00`);
      now.setTime(new Date(`${toParam}T23:59:59`).getTime());
    } else {
      const days = range === "day" ? 1 : range === "week" ? 7 : range === "quarter" ? 90 : range === "year" ? 365 : 30;
      start = new Date(now.getTime() - (days - 1) * 24 * 3600 * 1000);
      start.setHours(0, 0, 0, 0);
    }
    const prevStart = new Date(start.getTime() - (now.getTime() - start.getTime()) - 1);
    const prevEnd = new Date(start.getTime() - 1);

    const [currOrders, prevOrders, products] = await Promise.all([
      db.order.findMany({
        where: { createdAt: { gte: start, lte: now } },
        include: { items: true },
      }),
      db.order.findMany({
        where: { createdAt: { gte: prevStart, lte: prevEnd } },
        include: { items: true },
      }),
      db.product.findMany({ include: { category: true } }),
    ]);

    const sumUp = (orders: typeof currOrders) => {
      const valid = orders.filter((o) => !VALID_EXCLUDE.includes(o.status));
      const sales = valid.reduce((s, o) => s + o.subtotal - o.discount, 0);
      const cogs = valid.reduce((s, o) => s + o.costTotal, 0);
      const ordersCount = orders.length;
      const validCount = valid.length;
      return {
        sales,
        cogs,
        grossProfit: sales - cogs,
        ordersCount,
        aov: validCount ? Math.round(sales / validCount) : 0,
      };
    };

    const curr = sumUp(currOrders);
    const prev = sumUp(prevOrders);

    // العملاء الجدد في الفترة
    const [newCustomers, prevNewCustomers, allCustomers] = await Promise.all([
      db.customer.count({ where: { createdAt: { gte: start, lte: now } } }),
      db.customer.count({ where: { createdAt: { gte: prevStart, lte: prevEnd } } }),
      db.customer.count(),
    ]);

    const lowStockProducts = products
      .filter((p) => p.quantity <= p.minStock)
      .sort((a, b) => a.quantity - b.quantity)
      .slice(0, 5)
      .map((p) => ({ name: p.name, quantity: p.quantity, minStock: p.minStock }));

    const publishedCount = products.filter((p) => p.status === "published").length;
    const newOrdersCount = currOrders.filter((o) => ["new", "review"].includes(o.status)).length;

    // ===== سلسلة المبيعات =====
    const dayCount = Math.max(1, Math.round((now.getTime() - start.getTime()) / (24 * 3600 * 1000)) + 1);
    const bucketBy: "day" | "week" | "month" = dayCount <= 35 ? "day" : dayCount <= 130 ? "week" : "month";

    const buckets = new Map<string, Bucket>();
    const bucketIndex = (d: Date): [string, string] => {
      if (bucketBy === "day") {
        const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        return [key, arDay.format(d)];
      }
      if (bucketBy === "week") {
        const monday = new Date(d);
        const day = (d.getDay() + 6) % 7;
        monday.setDate(d.getDate() - day);
        return [`w-${monday.toISOString().slice(0, 10)}`, arWeek.format(monday)];
      }
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      return [key, arMonth.format(d)];
    };
    for (const o of currOrders) {
      if (VALID_EXCLUDE.includes(o.status)) continue;
      const [key, label] = bucketIndex(o.createdAt);
      const b = buckets.get(key) ?? { key, label, sales: 0, orders: 0, profit: 0 };
      b.sales += o.subtotal - o.discount;
      b.profit += o.subtotal - o.discount - o.costTotal;
      b.orders += 1;
      buckets.set(key, b);
    }
    const salesSeries = [...buckets.values()].sort((a, b) => a.key.localeCompare(b.key));

    // ===== أكثر المنتجات مبيعاً =====
    const productAgg = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const o of currOrders) {
      if (VALID_EXCLUDE.includes(o.status)) continue;
      for (const it of o.items) {
        const agg = productAgg.get(it.productId ?? it.name) ?? { name: it.name, qty: 0, revenue: 0 };
        agg.qty += it.qty;
        agg.revenue += it.lineTotal;
        productAgg.set(it.productId ?? it.name, agg);
      }
    }
    const topProducts = [...productAgg.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    // ===== توزيع الحالات =====
    const statusLabels: Record<string, string> = {
      new: "طلب جديد", review: "قيد المراجعة", confirmed: "تم التأكيد", preparing: "قيد التجهيز",
      ready: "جاهز للشحن", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي", returned: "مرتجع",
    };
    const statusDistribution = Object.entries(
      currOrders.reduce<Record<string, number>>((acc, o) => {
        acc[o.status] = (acc[o.status] ?? 0) + 1;
        return acc;
      }, {})
    ).map(([status, count]) => ({ status, label: statusLabels[status] ?? status, count }));

    // ===== أفضل التصنيفات =====
    const catMap = new Map<string, { name: string; revenue: number; orders: Set<string> }>();
    const productById = new Map(products.map((p) => [p.id, p]));
    for (const o of currOrders) {
      if (VALID_EXCLUDE.includes(o.status)) continue;
      for (const it of o.items) {
        if (!it.productId) continue;
        const cat = productById.get(it.productId)?.category.name ?? "أخرى";
        const agg = catMap.get(cat) ?? { name: cat, revenue: 0, orders: new Set<string>() };
        agg.revenue += it.lineTotal;
        agg.orders.add(o.id);
        catMap.set(cat, agg);
      }
    }
    const topCategories = [...catMap.values()]
      .map((c) => ({ name: c.name, revenue: c.revenue, orders: c.orders.size }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    // ===== أحدث الطلبات =====
    const latestOrders = [...currOrders]
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 6)
      .map((o) => ({
        id: o.id,
        customerName: o.fullName,
        total: o.total,
        status: o.status,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt,
      }));

    return ok({
      range,
      period: { from: start.toISOString(), to: now.toISOString() },
      kpis: {
        sales: { value: curr.sales, change: pctChange(curr.sales, prev.sales) },
        grossProfit: { value: curr.grossProfit, change: pctChange(curr.grossProfit, prev.grossProfit) },
        orders: { value: curr.ordersCount, change: pctChange(curr.ordersCount, prev.ordersCount) },
        aov: { value: curr.aov, change: pctChange(curr.aov, prev.aov) },
        productsCount: { value: publishedCount, change: null },
        lowStock: { value: lowStockProducts.length, change: null },
        customers: { value: allCustomers, change: pctChange(newCustomers, prevNewCustomers) },
        newOrders: { value: newOrdersCount, change: null },
      },
      salesSeries,
      latestOrders,
      topProducts,
      lowStockProducts,
      statusDistribution,
      topCategories,
    });
  });
}
