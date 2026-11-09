import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok } from "@/lib/api-helpers";
import { toPublicProduct } from "@/lib/api-helpers";

/** كتالوج المتجر العام — المنتجات المنشورة فقط */
export async function GET() {
  const products = await db.product.findMany({
    where: { status: "published" },
    orderBy: { popularity: "desc" },
  });
  return ok({ products: products.map(toPublicProduct) });
}
