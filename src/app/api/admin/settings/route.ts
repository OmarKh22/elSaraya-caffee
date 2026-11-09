import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

const ALLOWED_KEYS = ["storeInfo", "delivery", "payment", "website"];

/** قراءة الإعدادات كاملة */
export async function GET(req: NextRequest) {
  return withAdmin(req, "products:read", async () => {
    const rows = await db.setting.findMany();
    const settings: Record<string, unknown> = {};
    for (const row of rows) {
      try {
        settings[row.key] = JSON.parse(row.value);
      } catch {
        settings[row.key] = row.value;
      }
    }
    return ok({ settings });
  });
}

/** حفظ الإعدادات — مالك المتجر فقط */
export async function PUT(req: NextRequest) {
  return withAdmin(req, "settings:write", async () => {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return fail("بيانات غير صحيحة");

    for (const key of Object.keys(body)) {
      if (!ALLOWED_KEYS.includes(key)) continue;
      const value = body[key];
      if (typeof value !== "object" || value === null) continue;
      await db.setting.upsert({
        where: { key },
        update: { value: JSON.stringify(value) },
        create: { key, value: JSON.stringify(value) },
      });
    }
    return ok({ success: true });
  });
}
