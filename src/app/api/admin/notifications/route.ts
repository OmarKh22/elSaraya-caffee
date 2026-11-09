import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, withAdmin } from "@/lib/api-helpers";

/** مركز الإشعارات */
export async function GET(req: NextRequest) {
  return withAdmin(req, "notifications:read", async () => {
    const items = await db.notification.findMany({ orderBy: { createdAt: "desc" }, take: 60 });
    return ok({
      items,
      unreadCount: items.filter((n) => !n.read).length,
    });
  });
}
