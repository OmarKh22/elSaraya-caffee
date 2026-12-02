import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail } from "@/lib/api-helpers";
import { sendWhatsAppOrderNotification } from "@/lib/whatsapp";

/**
 * إنشاء طلب جديد من الموقع — نقطة نهاية عامة.
 * تنشئ/تحدّث العميل، تتحقق من كود الخصم، تحسب الرسوم،
 * وتسجل الطلب بحالة «طلب جديد» مع إشعار لصاحب المتجر.
 */
interface IncomingItem {
  productId: string; // slug
  weight?: number;
  grind?: string;
  qty: number;
}

const grindLabels: Record<string, string> = {
  whole: "حبوب كاملة",
  fine: "ناعم",
  medium: "وسط",
  coarse: "خشن",
};

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const customer = body?.customer;
  const items: IncomingItem[] = Array.isArray(body?.items) ? body.items : [];
  const paymentMethod = body?.paymentMethod === "online-demo" ? "online-demo" : "cod";
  const promoCode = typeof body?.promoCode === "string" ? body.promoCode.toUpperCase() : null;

  // ===== التحقق من المدخلات =====
  if (!customer?.fullName?.trim() || customer.fullName.trim().length < 3)
    return fail("الاسم بالكامل مطلوب");
  if (!/^01[0125][0-9]{8}$/.test(String(customer.phone ?? "").replace(/\s/g, "")))
    return fail("رقم الهاتف غير صحيح");
  if (!customer.governorate) return fail("المحافظة مطلوبة");
  if (!customer.area?.trim()) return fail("المنطقة مطلوبة");
  if (!customer.address?.trim() || customer.address.trim().length < 8)
    return fail("العنوان بالتفصيل مطلوب");
  if (items.length === 0) return fail("السلة فارغة");

  // ===== حل المنتجات وحساب الأسعار =====
  const resolved: {
    productId: string; name: string; weightLabel: string | null;
    grindLabel: string | null; unitPrice: number; qty: number; cost: number;
  }[] = [];
  for (const it of items) {
    const product = await db.product.findUnique({ where: { slug: it.productId } });
    if (!product || product.status !== "published") return fail(`المنتج غير متاح حالياً`);
    if (product.quantity <= 0 && product.type !== "coffee") return fail(`«${product.name}» غير متوفر حالياً`);
    const qty = Math.max(1, Math.min(20, Math.floor(Number(it.qty) || 1)));

    let weightLabel: string | null = null;
    let grindLabel: string | null = null;
    let unitPrice = product.basePrice;
    let cost = product.cost;

    if (product.type === "coffee") {
      const w = it.weight === 500 || it.weight === 1000 ? it.weight : 250;
      weightLabel = w === 1000 ? "١ كيلو" : w === 500 ? "٥٠٠ جرام" : "٢٥٠ جرام";
      grindLabel = grindLabels[it.grind ?? "fine"] ?? "ناعم";
      unitPrice =
        w === 500
          ? product.weight500 ?? Math.round(product.basePrice * 1.9)
          : w === 1000
            ? product.weight1000 ?? Math.round(product.basePrice * 3.6)
            : product.basePrice;
      cost = Math.round(product.cost * (w === 500 ? 1.9 : w === 1000 ? 3.6 : 1));
    }
    resolved.push({ productId: product.id, name: product.name, weightLabel, grindLabel, unitPrice, qty, cost });
  }

  const subtotal = resolved.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const costTotal = resolved.reduce((s, i) => s + i.cost * i.qty, 0);

  // ===== كود الخصم =====
  let discount = 0;
  let appliedCode: string | null = null;
  if (promoCode) {
    const promo = await db.promotion.findUnique({ where: { code: promoCode } });
    const now = new Date();
    if (
      promo && promo.active && promo.startsAt <= now && promo.expiresAt >= now &&
      (promo.usageLimit === null || promo.usedCount < promo.usageLimit) &&
      subtotal >= promo.minOrderValue
    ) {
      discount =
        promo.type === "percent" ? Math.round((subtotal * promo.value) / 100) : promo.value;
      if (promo.maxDiscount !== null) discount = Math.min(discount, promo.maxDiscount);
      discount = Math.min(discount, subtotal);
      appliedCode = promo.code;
      await db.promotion.update({ where: { id: promo.id }, data: { usedCount: { increment: 1 } } });
    }
  }

  // ===== رسوم التوصيل من الإعدادات =====
  let deliveryFee = 70;
  try {
    const setting = await db.setting.findUnique({ where: { key: "delivery" } });
    if (setting) {
      const delivery = JSON.parse(setting.value);
      const found = (delivery.governorates as { name: string; fee: number }[]).find(
        (g) => g.name === customer.governorate
      );
      if (found) deliveryFee = found.fee;
    }
  } catch {
    /* الإعدادات الافتراضية */
  }

  const total = subtotal - discount + deliveryFee;

  // ===== العميل (مطابقة برقم الهاتف) =====
  const phone = String(customer.phone).replace(/\s/g, "");
  const existing = await db.customer.findUnique({ where: { phone } });
  const customerRow = existing
    ? await db.customer.update({
        where: { id: existing.id },
        data: {
          name: customer.fullName.trim(),
          governorate: customer.governorate,
          area: customer.area.trim(),
          address: customer.address.trim(),
        },
      })
    : await db.customer.create({
        data: {
          name: customer.fullName.trim(),
          phone,
          governorate: customer.governorate,
          area: customer.area.trim(),
          address: customer.address.trim(),
        },
      });

  // ===== رقم الطلب =====
  const year = new Date().getFullYear();
  let orderId = "";
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `SRY-${year}-${Math.floor(100000 + Math.random() * 900000)}`;
    const clash = await db.order.findUnique({ where: { id: candidate } });
    if (!clash) {
      orderId = candidate;
      break;
    }
  }
  if (!orderId) return fail("تعذر توليد رقم الطلب، حاول مرة أخرى", 500);

  // ===== الحفظ =====
  const order = await db.order.create({
    data: {
      id: orderId,
      customerId: customerRow.id,
      fullName: customer.fullName.trim(),
      phone,
      governorate: customer.governorate,
      area: customer.area.trim(),
      address: customer.address.trim(),
      notes: customer.notes?.trim() || null,
      subtotal,
      discount,
      promoCode: appliedCode,
      deliveryFee,
      total,
      costTotal,
      paymentMethod,
      status: "new",
      stockApplied: false,
      items: {
        create: resolved.map((i) => ({
          productId: i.productId,
          name: i.name,
          weightLabel: i.weightLabel,
          grindLabel: i.grindLabel,
          unitPrice: i.unitPrice,
          qty: i.qty,
          lineTotal: i.unitPrice * i.qty,
          cost: i.cost,
        })),
      },
      events: { create: { status: "new", note: "تم استلام الطلب من الموقع" } },
    },
  });

  await db.notification.create({
    data: {
      type: "order",
      title: "طلب جديد وارد 🎉",
      body: `الطلب ${order.id} من ${order.fullName} بقيمة ${order.total} ج.م — بانتظار المراجعة.`,
      link: `#/admin/orders/${order.id}`,
    },
  });

  // إشعار واتساب للصاحب — بعد نجاح الحفظ الكامل، وفشله لا يفشل الطلب
  await sendWhatsAppOrderNotification(order.id);

  return ok({
    id: order.id,
    subtotal: order.subtotal,
    discount: order.discount,
    promoCode: order.promoCode,
    deliveryFee: order.deliveryFee,
    total: order.total,
  });
}
