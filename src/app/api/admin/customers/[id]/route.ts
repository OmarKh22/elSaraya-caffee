import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** ملف عميل كامل مع سجل الطلبات */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "customers:read", async () => {
    const { id } = await ctx.params;
    const customer = await db.customer.findUnique({
      where: { id },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          include: { items: { select: { name: true, qty: true, weightLabel: true } } },
        },
      },
    });
    if (!customer) return fail("العميل غير موجود", 404);

    const valid = customer.orders.filter((o) => o.status !== "cancelled" && o.status !== "returned");
    const totalSpent = valid.reduce((s, o) => s + o.total, 0);

    return ok({
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        governorate: customer.governorate,
        area: customer.area,
        address: customer.address,
        notes: customer.notes,
        createdAt: customer.createdAt,
        ordersCount: customer.orders.length,
        totalSpent,
        avgOrder: valid.length ? Math.round(totalSpent / valid.length) : 0,
        orders: customer.orders.map((o) => ({
          id: o.id,
          status: o.status,
          paymentStatus: o.paymentStatus,
          total: o.total,
          createdAt: o.createdAt,
          itemCount: o.items.reduce((s, i) => s + i.qty, 0),
          itemsSummary: o.items.map((i) => `${i.name}${i.weightLabel ? ` (${i.weightLabel})` : ""} ×${i.qty}`),
        })),
      },
    });
  });
}
