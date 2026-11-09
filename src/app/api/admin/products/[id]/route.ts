import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** تفاصيل منتج لإدارة */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "products:read", async () => {
    const { id } = await ctx.params;
    const p = await db.product.findUnique({ where: { id }, include: { category: true } });
    if (!p) return fail("المنتج غير موجود", 404);
    return ok({
      id: p.id, slug: p.slug, name: p.name,
      shortDescription: p.shortDescription, description: p.description,
      categoryId: p.categoryId, category: { id: p.category.id, name: p.category.name },
      basePrice: p.basePrice, oldPrice: p.oldPrice, weight500: p.weight500, weight1000: p.weight1000,
      cost: p.cost, image: p.image, gallery: JSON.parse(p.gallery || "[]"),
      popularity: p.popularity, bestSeller: p.bestSeller, isNew: p.isNew,
      type: p.type, roastLevel: p.roastLevel, notes: JSON.parse(p.notes || "[]"),
      sku: p.sku, quantity: p.quantity, minStock: p.minStock,
      status: p.status, createdAt: p.createdAt, updatedAt: p.updatedAt,
    });
  });
}

/** تحديث منتج — يسري فوراً على الموقع عند النشر */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "products:write", async () => {
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    if (!body) return fail("بيانات غير صحيحة");

    const existing = await db.product.findUnique({ where: { id } });
    if (!existing) return fail("المنتج غير موجود", 404);

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 3) return fail("اسم المنتج مطلوب (٣ أحرف على الأقل)");
      data.name = name;
    }
    if (body.shortDescription !== undefined) data.shortDescription = String(body.shortDescription).trim();
    if (body.description !== undefined) data.description = String(body.description).trim();
    if (body.categoryId !== undefined) {
      const cat = await db.category.findUnique({ where: { id: String(body.categoryId) } });
      if (!cat) return fail("التصنيف غير موجود");
      data.categoryId = cat.id;
    }
    if (body.basePrice !== undefined) {
      const v = Math.round(Number(body.basePrice));
      if (!Number.isFinite(v) || v <= 0) return fail("السعر يجب أن يكون رقماً موجباً");
      data.basePrice = v;
    }
    if (body.oldPrice !== undefined)
      data.oldPrice = body.oldPrice === null || body.oldPrice === "" ? null : Math.round(Number(body.oldPrice));
    if (body.weight500 !== undefined)
      data.weight500 = body.weight500 === null || body.weight500 === "" ? null : Math.round(Number(body.weight500));
    if (body.weight1000 !== undefined)
      data.weight1000 = body.weight1000 === null || body.weight1000 === "" ? null : Math.round(Number(body.weight1000));
    if (body.cost !== undefined) data.cost = Math.max(0, Math.round(Number(body.cost) || 0));
    if (body.image !== undefined) data.image = String(body.image);
    if (body.gallery !== undefined) data.gallery = JSON.stringify(Array.isArray(body.gallery) ? body.gallery : []);
    if (body.notes !== undefined) data.notes = JSON.stringify(Array.isArray(body.notes) ? body.notes : []);
    if (body.popularity !== undefined)
      data.popularity = Math.max(0, Math.min(100, Math.round(Number(body.popularity) || 0)));
    if (body.bestSeller !== undefined) data.bestSeller = !!body.bestSeller;
    if (body.isNew !== undefined) data.isNew = !!body.isNew;
    if (body.type !== undefined) data.type = body.type === "accessory" ? "accessory" : "coffee";
    if (body.roastLevel !== undefined) data.roastLevel = body.roastLevel ? String(body.roastLevel) : null;
    if (body.minStock !== undefined) data.minStock = Math.max(0, Math.round(Number(body.minStock) || 0));
    if (body.status !== undefined) data.status = body.status === "published" ? "published" : "draft";
    if (body.quantity !== undefined) {
      // تعديل الرصيد يسجل حركة مخزون
      const qty = Math.max(0, Math.round(Number(body.quantity)));
      const diff = qty - existing.quantity;
      data.quantity = qty;
      if (diff !== 0) {
        await db.stockMovement.create({
          data: {
            productId: id,
            type: "adjust",
            quantity: diff,
            reason: "تعديل مباشر من شاشة المنتج",
            createdBy: "لوحة التحكم",
          },
        });
      }
    }

    const updated = await db.product.update({ where: { id }, data });
    return ok({ id: updated.id, status: updated.status });
  });
}

/** حذف منتج (لا يُسمح إن كان مرتبطاً بطلبات — يُنصح بإلغاء النشر) */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "products:write", async () => {
    const { id } = await ctx.params;
    const existing = await db.product.findUnique({
      where: { id },
      include: { _count: { select: { orderItems: true } } },
    });
    if (!existing) return fail("المنتج غير موجود", 404);
    if (existing._count.orderItems > 0) {
      // المنتج مرتبط بطلبات — نحوّله لمسودة بدل الحذف للحفاظ على سلامة التقارير
      await db.product.update({ where: { id }, data: { status: "draft", quantity: 0 } });
      return ok({
        softDeleted: true,
        message: "المنتج مرتبط بطلبات سابقة — تم إلغاء نشره وتصفير مخزونه بدلاً من حذفه للحفاظ على سلامة التقارير.",
      });
    }
    await db.stockMovement.deleteMany({ where: { productId: id } });
    await db.product.delete({ where: { id } });
    return ok({ deleted: true });
  });
}
