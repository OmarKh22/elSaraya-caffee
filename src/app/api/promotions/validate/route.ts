import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail } from "@/lib/api-helpers";

/**
 * التحقق من كود الخصم قبل إتمام الطلب — نقطة نهاية عامة.
 * تفحص: التفعيل، التاريخ، حد الاستخدام، الحد الأدنى للطلب، وسقف الخصم.
 */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const code = String(body?.code ?? "").trim().toUpperCase();
  const subtotal = Number(body?.subtotal ?? 0);

  if (!code) return fail("من فضلك أدخل كود الخصم");
  if (!Number.isFinite(subtotal) || subtotal < 0) return fail("قيمة الطلب غير صحيحة");

  const promo = await db.promotion.findUnique({ where: { code } });
  if (!promo) return fail("كود الخصم غير موجود");
  if (!promo.active) return fail("هذا الكود غير مفعّل حالياً");
  const now = new Date();
  if (promo.startsAt > now) return fail("هذا الكود لم يبدأ بعد");
  if (promo.expiresAt < now) return fail("انتهت صلاحية هذا الكود");
  if (promo.usageLimit !== null && promo.usedCount >= promo.usageLimit)
    return fail("تم استنفاد عدد مرات استخدام هذا الكود");
  if (subtotal < promo.minOrderValue)
    return fail(`هذا الكود يتطلب طلباً بقيمة ${promo.minOrderValue} ج.م على الأقل`);

  let discount =
    promo.type === "percent" ? Math.round((subtotal * promo.value) / 100) : promo.value;
  if (promo.maxDiscount !== null) discount = Math.min(discount, promo.maxDiscount);
  discount = Math.min(discount, subtotal);

  return ok({
    valid: true,
    code: promo.code,
    discount,
    message:
      promo.type === "percent"
        ? `تم تطبيق خصم ${promo.value}٪ على طلبك`
        : `تم تطبيق خصم ${promo.value} ج.م على طلبك`,
  });
}
