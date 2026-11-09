import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/api-helpers";

/** قائمة العملاء مع مؤشرات مجمعة */
export async function GET(req: NextRequest) {
  return withAdmin(req, "customers:read", async () => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() ?? "";
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") ?? 10)));

    const customers = await db.customer.findMany({
      where: q ? { OR: [{ name: { contains: q } }, { phone: { contains: q } }] } : {},
      orderBy: { createdAt: "desc" },
      include: { orders: { select: { total: true, createdAt: true, status: true } } },
    });

    const enriched = customers
      .map((c) => {
        const validOrders = c.orders.filter((o) => o.status !== "cancelled" && o.status !== "returned");
        const totalSpent = validOrders.reduce((s, o) => s + o.total, 0);
        const lastOrder = c.orders.reduce<Date | null>(
          (max, o) => (!max || o.createdAt > max ? o.createdAt : max),
          null
        );
        return {
          id: c.id,
          name: c.name,
          phone: c.phone,
          email: c.email,
          governorate: c.governorate,
          area: c.area,
          ordersCount: c.orders.length,
          totalSpent,
          avgOrder: validOrders.length ? Math.round(totalSpent / validOrders.length) : 0,
          lastOrderAt: lastOrder,
          createdAt: c.createdAt,
        };
      })
      .sort((a, b) => (b.lastOrderAt?.getTime() ?? 0) - (a.lastOrderAt?.getTime() ?? 0));

    const start = (page - 1) * pageSize;
    return ok({
      items: enriched.slice(start, start + pageSize),
      total: enriched.length,
      page,
      pageCount: Math.max(1, Math.ceil(enriched.length / pageSize)),
    });
  });
}
