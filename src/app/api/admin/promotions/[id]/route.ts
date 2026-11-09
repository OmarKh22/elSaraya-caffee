import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** تحديث كود خصم (تفعيل/إيقاف/تعديل) */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "promotions:write", async () => {
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    const existing = await db.promotion.findUnique({ where: { id } });
    if (!existing) return fail("الكود غير موجود", 404);

    const data: Record<string, unknown> = {};
    if (body.active !== undefined) data.active = !!body.active;
    if (body.value !== undefined) {
      const v = Math.round(Number(body.value));
      if (v <= 0) return fail("قيمة الخصم يجب أن تكون موجبة");
      data.value = v;
    }
    if (body.minOrderValue !== undefined) data.minOrderValue = Math.max(0, Math.round(Number(body.minOrderValue) || 0));
    if (body.maxDiscount !== undefined) data.maxDiscount = body.maxDiscount ? Math.round(Number(body.maxDiscount)) : null;
    if (body.expiresAt !== undefined) {
      const d = new Date(body.expiresAt);
      if (d <= existing.startsAt) return fail("تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء");
      data.expiresAt = d;
    }
    if (body.usageLimit !== undefined) data.usageLimit = body.usageLimit ? Math.round(Number(body.usageLimit)) : null;

    await db.promotion.update({ where: { id }, data });
    return ok({ success: true });
  });
}

/** حذف كود خصم */
export async function DELETE(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "promotions:write", async () => {
    const { id } = await ctx.params;
    const existing = await db.promotion.findUnique({ where: { id } });
    if (!existing) return fail("الكود غير موجود", 404);
    await db.promotion.delete({ where: { id } });
    return ok({ deleted: true });
  });
}
