import type { NextRequest } from "next/server";
import { withAdmin, ok } from "@/lib/api-helpers";
import { db } from "@/lib/db";
import { roleLabels, type Role } from "@/lib/auth";

/** بيانات المستخدم الحالي — تُستخدم لاستعادة الجلسة */
export async function GET(req: NextRequest) {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return ok({ user: null });

  const session = await db.session.findUnique({ where: { token }, include: { user: true } });
  if (!session || session.expiresAt < new Date()) return ok({ user: null });

  const u = session.user;
  return ok({
    user: {
      id: u.id,
      username: u.username,
      name: u.name,
      role: u.role as Role,
      roleLabel: roleLabels[u.role as Role] ?? u.role,
    },
  });
}

/** التحقق الداخلي المستخدم بواسطة withAdmin */
export async function POST(req: NextRequest) {
  return withAdmin(req, "notifications:read", async () => ok({ success: true }));
}
