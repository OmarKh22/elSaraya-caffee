import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** قائمة أكواد الخصم */
export async function GET(req: NextRequest) {
  return withAdmin(req, "promotions:read", async () => {
    const promos = await db.promotion.findMany({ orderBy: { createdAt: "desc" } });
    const now = new Date();
    return ok({
      items: promos.map((p) => ({
        id: p.id,
        code: p.code,
        type: p.type,
        value: p.value,
        minOrderValue: p.minOrderValue,
        maxDiscount: p.maxDiscount,
        startsAt: p.startsAt,
        expiresAt: p.expiresAt,
        usageLimit: p.usageLimit,
        usedCount: p.usedCount,
        active: p.active,
        expired: p.expiresAt < now,
        createdAt: p.createdAt,
      })),
    });
  });
}

/** إنشاء كود خصم */
export async function POST(req: NextRequest) {
  return withAdmin(req, "promotions:write", async () => {
    const body = await req.json().catch(() => null);
    const code = String(body?.code ?? "").trim().toUpperCase();
    const type = body?.type === "fixed" ? "fixed" : "percent";
    const value = Math.round(Number(body?.value ?? 0));
    const minOrderValue = Math.max(0, Math.round(Number(body?.minOrderValue ?? 0)));
    const maxDiscount = body?.maxDiscount ? Math.round(Number(body.maxDiscount)) : null;
    const startsAt = body?.startsAt ? new Date(body.startsAt) : new Date();
    const expiresAt = body?.expiresAt ? new Date(body.expiresAt) : new Date(Date.now() + 30 * 24 * 3600 * 1000);
    const usageLimit = body?.usageLimit ? Math.round(Number(body.usageLimit)) : null;
    const active = body?.active !== false;

    if (!/^[A-Z0-9]{3,20}$/.test(code)) return fail("الكود يجب أن يكون حروفاً وأرقاماً إنجليزية (٣-٢٠ حرفاً)");
    if (!Number.isFinite(value) || value <= 0) return fail("قيمة الخصم يجب أن تكون رقماً موجباً");
    if (type === "percent" && value > 90) return fail("نسبة الخصم لا يمكن أن تتجاوز ٩٠٪");
    if (expiresAt <= startsAt) return fail("تاريخ الانتهاء يجب أن يكون بعد تاريخ البدء");
    if (await db.promotion.findUnique({ where: { code } })) return fail("هذا الكود موجود بالفعل");

    const promo = await db.promotion.create({
      data: { code, type, value, minOrderValue, maxDiscount, startsAt, expiresAt, usageLimit, active },
    });
    return ok({ id: promo.id }, 201);
  });
}
