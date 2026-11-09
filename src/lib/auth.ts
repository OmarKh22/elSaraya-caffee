import { db } from "@/lib/db";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { newToken } from "./auth-hash";
import { roleCan, type Role } from "./auth-roles";

export { hashPassword, verifyPassword } from "./auth-hash";
export { roleCan, roleLabels, rolePermissions } from "./auth-roles";
export type { Role } from "./auth-roles";

// ===================== الجلسات =====================

const SESSION_DAYS = 7;

export async function createSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.session.create({ data: { token, userId, expiresAt } });
  return { token, expiresAt };
}

export interface AuthedUser {
  id: string;
  username: string;
  name: string;
  role: Role;
}

/** يستخرج المستخدم من ترويسة Authorization ويتحقق من الصلاحية */
export async function requireAuth(
  req: NextRequest,
  permission?: string
): Promise<{ user?: AuthedUser; error?: NextResponse }> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return { error: NextResponse.json({ error: "غير مصرح — يرجى تسجيل الدخول" }, { status: 401 }) };
  }
  const session = await db.session.findUnique({
    where: { token },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date()) {
    return { error: NextResponse.json({ error: "انتهت الجلسة — يرجى تسجيل الدخول من جديد" }, { status: 401 }) };
  }
  const user: AuthedUser = {
    id: session.user.id,
    username: session.user.username,
    name: session.user.name,
    role: session.user.role as Role,
  };
  if (permission && !roleCan(user.role, permission)) {
    return {
      error: NextResponse.json(
        { error: "ليست لديك صلاحية تنفيذ هذا الإجراء" },
        { status: 403 }
      ),
    };
  }
  return { user };
}
