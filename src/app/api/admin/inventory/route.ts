import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/api-helpers";

/** نظرة شاملة على المخزون + آخر الحركات */
export async function GET(req: NextRequest) {
  return withAdmin(req, "inventory:read", async () => {
    const products = await db.product.findMany({
      orderBy: { quantity: "asc" },
      include: { category: true },
    });

    const rows = products.map((p) => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      image: p.image,
      category: p.category.name,
      quantity: p.quantity,
      minStock: p.minStock,
      cost: p.cost,
      value: p.quantity * p.cost,
      state: p.quantity <= 0 ? "out" : p.quantity <= p.minStock ? "low" : "in",
      status: p.status,
    }));

    const movements = await db.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { product: { select: { name: true, sku: true } } },
    });

    return ok({
      rows,
      totals: {
        products: rows.length,
        totalValue: rows.reduce((s, r) => s + r.value, 0),
        lowCount: rows.filter((r) => r.state === "low").length,
        outCount: rows.filter((r) => r.state === "out").length,
      },
      movements: movements.map((m) => ({
        id: m.id,
        productName: m.product.name,
        sku: m.product.sku,
        type: m.type,
        quantity: m.quantity,
        reason: m.reason,
        orderId: m.orderId,
        createdBy: m.createdBy,
        createdAt: m.createdAt,
      })),
    });
  });
}
