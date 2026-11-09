import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** نسخ منتج كمسودة جديدة */
export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "products:write", async () => {
    const { id } = await ctx.params;
    const source = await db.product.findUnique({ where: { id } });
    if (!source) return fail("المنتج غير موجود", 404);

    let slug = `${source.slug}-copy`;
    let n = 2;
    while (await db.product.findUnique({ where: { slug } })) slug = `${source.slug}-copy-${n++}`;
    let sku = `${source.sku}-C`;
    let m = 2;
    while (await db.product.findUnique({ where: { sku } })) sku = `${source.sku}-C${m++}`;

    const copy = await db.product.create({
      data: {
        slug,
        sku,
        name: `${source.name} (نسخة)`,
        shortDescription: source.shortDescription,
        description: source.description,
        categoryId: source.categoryId,
        basePrice: source.basePrice,
        oldPrice: source.oldPrice,
        weight500: source.weight500,
        weight1000: source.weight1000,
        cost: source.cost,
        image: source.image,
        gallery: source.gallery,
        rating: source.rating,
        reviewsCount: source.reviewsCount,
        popularity: source.popularity,
        bestSeller: false,
        isNew: false,
        type: source.type,
        roastLevel: source.roastLevel,
        notes: source.notes,
        quantity: 0,
        minStock: source.minStock,
        status: "draft",
      },
    });
    return ok({ id: copy.id, slug: copy.slug }, 201);
  });
}
