import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/api-helpers";

/** سجل حركات المخزون الكامل — تصفية وترقيم */
export async function GET(req: NextRequest) {
  return withAdmin(req, "inventory:read", async () => {
    const url = new URL(req.url);
    const type = url.searchParams.get("type") ?? "";
    const productId = url.searchParams.get("productId") ?? "";
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const pageSize = Math.min(100, Math.max(10, Number(url.searchParams.get("pageSize") ?? 20)));

    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (productId) where.productId = productId;

    const [rows, total] = await Promise.all([
      db.stockMovement.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { product: { select: { name: true, sku: true } } },
      }),
      db.stockMovement.count({ where }),
    ]);

    return ok({
      items: rows.map((m) => ({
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
      total,
      page,
      pageCount: Math.max(1, Math.ceil(total / pageSize)),
    });
  });
}
