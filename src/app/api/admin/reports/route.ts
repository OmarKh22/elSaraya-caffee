import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/api-helpers";

const VALID_EXCLUDE = ["cancelled", "returned"];

/** تقارير الأعمال — مبيعات وأرباح ومنتجات وعملاء وطلبات من بيانات حقيقية */
export async function GET(req: NextRequest) {
  return withAdmin(req, "reports:read", async () => {
    const url = new URL(req.url);
    const fromParam = url.searchParams.get("from");
    const toParam = url.searchParams.get("to");
    const now = new Date();
    const to = toParam ? new Date(`${toParam}T23:59:59`) : now;
    const from = fromParam ? new Date(`${fromParam}T00:00:00`) : new Date(to.getTime() - 29 * 24 * 3600 * 1000);

    const [orders, products, customers] = await Promise.all([
      db.order.findMany({
        where: { createdAt: { gte: from, lte: to } },
        include: { items: true },
        orderBy: { createdAt: "asc" },
      }),
      db.product.findMany({ include: { category: true } }),
      db.customer.findMany({ include: { orders: { select: { total: true, createdAt: true, status: true } } } }),
    ]);

    const valid = orders.filter((o) => !VALID_EXCLUDE.includes(o.status));
    const productById = new Map(products.map((p) => [p.id, p]));

    // ===== ملخص المبيعات =====
    const sales = valid.reduce((s, o) => s + o.subtotal - o.discount, 0);
    const collected = orders.filter((o) => o.paymentStatus === "paid").reduce((s, o) => s + o.total, 0);
    const discountsTotal = orders.reduce((s, o) => s + o.discount, 0);
    const deliveryFeesTotal = valid.reduce((s, o) => s + o.deliveryFee, 0);
    const cogs = valid.reduce((s, o) => s + o.costTotal, 0);
    const grossProfit = sales - cogs;

    // ===== أداء المنتجات =====
    const prodAgg = new Map<string, { name: string; category: string; qty: number; revenue: number; cost: number }>();
    for (const o of valid) {
      for (const it of o.items) {
        const key = it.productId ?? it.name;
        const p = it.productId ? productById.get(it.productId) : undefined;
        const agg = prodAgg.get(key) ?? {
          name: it.name,
          category: p?.category.name ?? "أخرى",
          qty: 0, revenue: 0, cost: 0,
        };
        agg.qty += it.qty;
        agg.revenue += it.lineTotal;
        agg.cost += it.cost * it.qty;
        prodAgg.set(key, agg);
      }
    }
    const productPerformance = [...prodAgg.values()]
      .map((p) => ({ ...p, grossProfit: p.revenue - p.cost }))
      .sort((a, b) => b.revenue - a.revenue);

    // ===== أداء التصنيفات =====
    const catAgg = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const p of productPerformance) {
      const agg = catAgg.get(p.category) ?? { name: p.category, qty: 0, revenue: 0 };
      agg.qty += p.qty;
      agg.revenue += p.revenue;
      catAgg.set(p.category, agg);
    }
    const categoryPerformance = [...catAgg.values()].sort((a, b) => b.revenue - a.revenue);

    // ===== تحليلات العملاء =====
    const customersInPeriod = new Map<string, { name: string; orders: number; spent: number }>();
    for (const o of valid) {
      const agg = customersInPeriod.get(o.customerId) ?? { name: o.fullName, orders: 0, spent: 0 };
      agg.orders += 1;
      agg.spent += o.total;
      customersInPeriod.set(o.customerId, agg);
    }
    const returning = [...customersInPeriod.values()].filter((c) => c.orders > 1);
    const newCustomers = customers.filter(
      (c) => c.createdAt >= from && c.createdAt <= to
    ).length;
    const topCustomers = [...customersInPeriod.values()]
      .sort((a, b) => b.spent - a.spent)
      .slice(0, 8)
      .map((c) => ({ ...c, avg: Math.round(c.spent / c.orders) }));

    // ===== تحليلات الطلبات =====
    const statusLabels: Record<string, string> = {
      new: "طلب جديد", review: "قيد المراجعة", confirmed: "تم التأكيد", preparing: "قيد التجهيز",
      ready: "جاهز للشحن", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي", returned: "مرتجع",
    };
    const byStatus = Object.entries(
      orders.reduce<Record<string, number>>((acc, o) => {
        acc[o.status] = (acc[o.status] ?? 0) + 1;
        return acc;
      }, {})
    ).map(([status, count]) => ({ status, label: statusLabels[status] ?? status, count }));

    const byPayment = Object.entries(
      orders.reduce<Record<string, { count: number; total: number }>>((acc, o) => {
        const key = o.paymentMethod === "cod" ? "cod" : "online";
        acc[key] = acc[key] ?? { count: 0, total: 0 };
        acc[key].count += 1;
        acc[key].total += o.total;
        return acc;
      }, {})
    ).map(([method, v]) => ({ method, label: method === "cod" ? "الدفع عند الاستلام" : "دفع إلكتروني (تجريبي)", ...v }));

    // اتجاه يومي
    const dailyMap = new Map<string, { label: string; sales: number; orders: number }>();
    const arDay = new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short" });
    for (const o of valid) {
      const key = o.createdAt.toISOString().slice(0, 10);
      const d = dailyMap.get(key) ?? { label: arDay.format(o.createdAt), sales: 0, orders: 0 };
      d.sales += o.subtotal - o.discount;
      d.orders += 1;
      dailyMap.set(key, d);
    }
    const dailyTrend = [...dailyMap.entries()]
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([, v]) => v);

    return ok({
      period: { from: from.toISOString(), to: to.toISOString() },
      salesSummary: {
        sales,
        collected,
        discountsTotal,
        deliveryFeesTotal,
        cogs,
        grossProfit,
        netProfit: null, // لا تتوفر بيانات المصاريف التشغيلية بعد
        ordersCount: orders.length,
        validOrdersCount: valid.length,
        aov: valid.length ? Math.round(sales / valid.length) : 0,
      },
      productPerformance,
      categoryPerformance,
      customerAnalytics: {
        totalCustomers: customers.length,
        activeInPeriod: customersInPeriod.size,
        newInPeriod: newCustomers,
        returningInPeriod: returning.length,
        repeatRate: customersInPeriod.size
          ? Math.round((returning.length / customersInPeriod.size) * 100)
          : 0,
        avgSpend: customersInPeriod.size
          ? Math.round([...customersInPeriod.values()].reduce((s, c) => s + c.spent, 0) / customersInPeriod.size)
          : 0,
        topCustomers,
      },
      orderAnalytics: {
        byStatus,
        byPayment,
        delivered: orders.filter((o) => o.status === "delivered").length,
        cancelled: orders.filter((o) => o.status === "cancelled").length,
        returned: orders.filter((o) => o.status === "returned").length,
        aov: valid.length ? Math.round(sales / valid.length) : 0,
        dailyTrend,
      },
    });
  });
}
