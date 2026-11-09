import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

/** قائمة المنتجات الإدارية — بحث وتصفية وترتيب وترقيم صفحات */
export async function GET(req: NextRequest) {
  return withAdmin(req, "products:read", async () => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim() ?? "";
    const category = url.searchParams.get("category") ?? "";
    const status = url.searchParams.get("status") ?? "";
    const availability = url.searchParams.get("availability") ?? "";
    const sort = url.searchParams.get("sort") ?? "newest";
    const page = Math.max(1, Number(url.searchParams.get("page") ?? 1));
    const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get("pageSize") ?? 10)));

    const where: Record<string, unknown> = {};
    if (q) where.OR = [{ name: { contains: q } }, { sku: { contains: q } }];
    if (category) where.categoryId = category;
    if (status === "published" || status === "draft") where.status = status;

    const orderBy: Record<string, string> =
      sort === "price-asc" ? { basePrice: "asc" }
      : sort === "price-desc" ? { basePrice: "desc" }
      : sort === "name" ? { name: "asc" }
      : sort === "quantity" ? { quantity: "asc" }
      : { createdAt: "desc" };

    const [all, total] = await Promise.all([
      db.product.findMany({ where, orderBy, include: { category: true } }),
      db.product.count({ where }),
    ]);

    let list = all;
    if (availability === "in") list = list.filter((p) => p.quantity > p.minStock);
    else if (availability === "low") list = list.filter((p) => p.quantity > 0 && p.quantity <= p.minStock);
    else if (availability === "out") list = list.filter((p) => p.quantity <= 0);

    const start = (page - 1) * pageSize;
    const items = list.slice(start, start + pageSize).map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      shortDescription: p.shortDescription,
      image: p.image,
      category: { id: p.category.id, name: p.category.name },
      basePrice: p.basePrice,
      oldPrice: p.oldPrice,
      weight500: p.weight500,
      weight1000: p.weight1000,
      cost: p.cost,
      sku: p.sku,
      quantity: p.quantity,
      minStock: p.minStock,
      status: p.status,
      bestSeller: p.bestSeller,
      isNew: p.isNew,
      type: p.type,
      createdAt: p.createdAt,
    }));

    return ok({
      items,
      total,
      filtered: list.length,
      page,
      pageCount: Math.max(1, Math.ceil(list.length / pageSize)),
    });
  });
}

/** إنشاء منتج جديد (مسودة أو منشور) */
export async function POST(req: NextRequest) {
  return withAdmin(req, "products:write", async () => {
    const body = await req.json().catch(() => null);
    if (!body) return fail("بيانات غير صحيحة");

    const name = String(body.name ?? "").trim();
    const categoryId = String(body.categoryId ?? "").trim();
    const basePrice = Math.round(Number(body.basePrice ?? 0));
    const type = body.type === "accessory" ? "accessory" : "coffee";

    if (name.length < 3) return fail("اسم المنتج مطلوب (٣ أحرف على الأقل)");
    if (!categoryId) return fail("التصنيف مطلوب");
    if (!Number.isFinite(basePrice) || basePrice <= 0) return fail("السعر يجب أن يكون رقماً موجباً");

    const category = await db.category.findUnique({ where: { id: categoryId } });
    if (!category) return fail("التصنيف غير موجود");

    // مقطع رابط فريد
    const baseSlug =
      String(body.slug ?? "").trim() ||
      `product-${Date.now().toString(36)}`;
    let slug = baseSlug;
    let n = 2;
    while (await db.product.findUnique({ where: { slug } })) slug = `${baseSlug}-${n++}`;

    // رمز منتج فريد
    const baseSku = String(body.sku ?? "").trim() || `SRY-${Date.now().toString(36).toUpperCase()}`;
    let sku = baseSku;
    let m = 2;
    while (await db.product.findUnique({ where: { sku } })) sku = `${baseSku}-${m++}`;

    const status = body.status === "published" ? "published" : "draft";
    const quantity = Math.max(0, Math.round(Number(body.quantity ?? 0)));
    const product = await db.product.create({
      data: {
        slug,
        name,
        shortDescription: String(body.shortDescription ?? "").trim(),
        description: String(body.description ?? "").trim(),
        categoryId,
        basePrice,
        oldPrice: body.oldPrice ? Math.round(Number(body.oldPrice)) : null,
        weight500: body.weight500 ? Math.round(Number(body.weight500)) : null,
        weight1000: body.weight1000 ? Math.round(Number(body.weight1000)) : null,
        cost: Math.max(0, Math.round(Number(body.cost ?? 0))),
        image: String(body.image ?? "/images/products/turki-sada.jpg"),
        gallery: JSON.stringify(Array.isArray(body.gallery) ? body.gallery : []),
        popularity: Math.max(0, Math.min(100, Math.round(Number(body.popularity ?? 50)))),
        bestSeller: !!body.bestSeller,
        isNew: !!body.isNew,
        type,
        roastLevel: body.roastLevel ? String(body.roastLevel) : null,
        notes: JSON.stringify(Array.isArray(body.notes) ? body.notes : []),
        sku,
        quantity,
        minStock: Math.max(0, Math.round(Number(body.minStock ?? 5))),
        status,
      },
    });

    if (quantity > 0) {
      await db.stockMovement.create({
        data: {
          productId: product.id,
          type: "in",
          quantity,
          reason: `كمية افتتاحية عند ${status === "published" ? "النشر" : "الحفظ كمسودة"}`,
          createdBy: "النظام",
        },
      });
    }

    return ok({ id: product.id, slug: product.slug }, 201);
  });
}
