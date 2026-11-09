import { NextResponse } from "next/server";
import { requireAuth } from "./auth";
import type { NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";

export const ok = (data: unknown, init?: number) =>
  NextResponse.json(data, { status: init ?? 200 });

export const fail = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });

/** تغليف آمن لنقاط النهاية الإدارية مع فرض الصلاحيات على الخادم */
export async function withAdmin(
  req: NextRequest,
  permission: string,
  handler: (userId: string, actorName: string, role: string) => Promise<NextResponse>
): Promise<NextResponse> {
  const { user, error } = await requireAuth(req, permission);
  if (error || !user) return error!;
  try {
    return await handler(user.id, user.name, user.role);
  } catch (e) {
    console.error("[api]", e);
    const message = e instanceof Prisma.PrismaClientKnownRequestError ? "تعذر تنفيذ العملية — تحقق من البيانات" : "حدث خطأ غير متوقع في الخادم";
    return fail(message, 500);
  }
}

/** شكل المنتج كما يستهلكه الموقع العام */
export function toPublicProduct(p: {
  slug: string; name: string; shortDescription: string; description: string;
  categoryId: string; basePrice: number; oldPrice: number | null; weight500: number | null;
  weight1000: number | null; image: string; gallery: string; rating: number;
  reviewsCount: number; popularity: number; bestSeller: boolean; isNew: boolean;
  quantity: number; type: string; roastLevel: string | null; notes: string;
}) {
  return {
    id: p.slug,
    name: p.name,
    shortDescription: p.shortDescription,
    description: p.description,
    category: p.categoryId,
    basePrice: p.basePrice,
    oldPrice: p.oldPrice ?? undefined,
    weight500: p.weight500 ?? undefined,
    weight1000: p.weight1000 ?? undefined,
    image: p.image,
    gallery: JSON.parse(p.gallery || "[]") as string[],
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    popularity: p.popularity,
    bestSeller: p.bestSeller,
    isNew: p.isNew,
    inStock: p.quantity > 0,
    type: p.type,
    roastLevel: (p.roastLevel ?? undefined) as string | undefined,
    notes: JSON.parse(p.notes || "[]") as string[],
  };
}
