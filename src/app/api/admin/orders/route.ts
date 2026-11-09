import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/api-helpers";

/** قائمة الطلبات الإدارية — بحث وتصفية وترقيم */
export async function GET(req: NextRequest) {
  return withAdmin(req, "orders:read", async () => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() ?? "";
    const status = url.searchParams.get("status") ?? "";
    const paymentStatus = url.searchParams.get("paymentStatus") ?? "";
    const paymentMethod = url.searchParams.get("paymentMethod") ?? "";
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") ?? 10)));

    const where: Record<string, unknown> = {};
    if (q) where.OR = [{ id: { contains: q } }, { fullName: { contains: q } }, { phone: { contains: q } }];
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;
    if (paymentMethod) where.paymentMethod = paymentMethod;
    if (from || to) {
      where.createdAt = {
        ...(from ? { gte: new Date(`${from}T00:00:00`) } : {}),
        ...(to ? { lte: new Date(`${to}T23:59:59`) } : {}),
      };
    }

    const [rows, total] = await Promise.all([
      db.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { items: { select: { name: true, qty: true } } },
      }),
      db.order.count({ where }),
    ]);

    const items = rows.map((o) => ({
      id: o.id,
      customerName: o.fullName,
      phone: o.phone,
      governorate: o.governorate,
      itemsSummary: o.items.map((i) => `${i.name} ×${i.qty}`),
      itemCount: o.items.reduce((s, i) => s + i.qty, 0),
      subtotal: o.subtotal,
      discount: o.discount,
      deliveryFee: o.deliveryFee,
      total: o.total,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      status: o.status,
      createdAt: o.createdAt,
    }));

    return ok({ items, total, page, pageCount: Math.max(1, Math.ceil(total / pageSize)) });
  });
}
