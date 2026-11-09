import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** تعليم الإشعارات كمقروءة — واحدة أو الكل */
export async function POST(req: NextRequest) {
  return withAdmin(req, "notifications:read", async () => {
    const body = await req.json().catch(() => ({}));
    if (body?.id) {
      await db.notification.updateMany({ where: { id: String(body.id) }, data: { read: true } });
    } else if (body?.all) {
      await db.notification.updateMany({ data: { read: true } });
    } else {
      return fail("حدد الإشعار أو اطلب تعليم الكل");
    }
    return ok({ success: true });
  });
}
