import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok } from "@/lib/api-helpers";

/** تسجيل الخروج — يحذف الجلسة من الخادم */
export async function POST(req: NextRequest) {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (token) {
    await db.session.deleteMany({ where: { token } });
  }
  return ok({ success: true });
}
