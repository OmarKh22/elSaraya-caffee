import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** تسجيل حركة مخزون — إضافة أو خصم مع السبب */
export async function POST(req: NextRequest) {
  return withAdmin(req, "inventory:write", async (_userId, actorName) => {
    const body = await req.json().catch(() => null);
    const productId = String(body?.productId ?? "");
    const type = body?.type === "out" ? "out" : "in";
    const quantity = Math.round(Number(body?.quantity ?? 0));
    const reason = String(body?.reason ?? "").trim();

    if (!productId) return fail("المنتج مطلوب");
    if (!Number.isFinite(quantity) || quantity <= 0) return fail("الكمية يجب أن تكون رقماً موجباً");
    if (reason.length < 3) return fail("سبب الحركة مطلوب (٣ أحرف على الأقل)");

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) return fail("المنتج غير موجود", 404);

    if (type === "out" && product.quantity < quantity) {
      return fail(`الكمية المتاحة (${product.quantity}) أقل من المطلوب خصمه`);
    }

    const updated = await db.product.update({
      where: { id: productId },
      data: { quantity: type === "in" ? { increment: quantity } : { decrement: quantity } },
    });

    await db.stockMovement.create({
      data: {
        productId,
        type,
        quantity: type === "in" ? quantity : -quantity,
        reason,
        createdBy: actorName,
      },
    });

    // تنبيه عند تجاوز الحد الأدنى بعد الحركة
    if (type === "out" && updated.quantity <= updated.minStock) {
      await db.notification.create({
        data: {
          type: "stock",
          title: updated.quantity <= 0 ? "منتج نفد من المخزون" : "مخزون منخفض",
          body: `«${updated.name}» — المتاح الآن ${updated.quantity} (الحد الأدنى ${updated.minStock}).`,
          link: "#/admin/inventory",
        },
      });
    }

    return ok({ quantity: updated.quantity });
  });
}
