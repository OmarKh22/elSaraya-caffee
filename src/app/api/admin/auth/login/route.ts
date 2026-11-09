import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail } from "@/lib/api-helpers";
import { verifyPassword, createSession, roleLabels, type Role } from "@/lib/auth";

/** تسجيل دخول لوحة التحكم — ينشئ جلسة موثقة على الخادم */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const username = String(body?.username ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!username || !password) return fail("من فضلك أدخل اسم المستخدم وكلمة المرور");

  // إبطاء محاولات التخمين
  await new Promise((r) => setTimeout(r, 350));

  const user = await db.adminUser.findUnique({ where: { username } });
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return fail("بيانات الدخول غير صحيحة", 401);
  }

  const { token, expiresAt } = await createSession(user.id);
  return ok({
    token,
    expiresAt: expiresAt.toISOString(),
    user: {
      id: user.id,
      username: user.username,
      name: user.name,
      role: user.role as Role,
      roleLabel: roleLabels[user.role as Role] ?? user.role,
    },
  });
}
