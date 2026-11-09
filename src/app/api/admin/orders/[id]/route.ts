import type { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { ok, fail, withAdmin } from "@/lib/api-helpers";

export const ORDER_STATUSES = [
  "new", "review", "confirmed", "preparing", "ready", "shipped", "delivered", "cancelled", "returned",
] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

/** الحالات التي يعني دخولها أن المخزون خُصم فعلياً */
const STOCK_ACTIVE: OrderStatus[] = ["confirmed", "preparing", "ready", "shipped", "delivered"];

/** تفاصيل الطلب */
export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "orders:read", async () => {
    const { id } = await ctx.params;
    const order = await db.order.findUnique({
      where: { id },
      include: { items: true, events: { orderBy: { createdAt: "asc" } } },
    });
    if (!order) return fail("الطلب غير موجود", 404);
    return ok({ order });
  });
}

/**
 * تحديث الطلب — الحالة / الدفع / ملاحظات داخلية.
 * يدير خصم المخزون واسترجاعه بدقة دون ازدواج:
 * - الدخول لحالة تفعيل (مؤكد فأعلى) يخصم المخزون مرة واحدة فقط.
 * - الإلغاء بعد الخصم يسترجع الكمية.
 * - المرتجع يسترجع الكمية ويحوّل الدفع إلى «مسترد».
 */
export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  return withAdmin(req, "orders:write", async (_userId, actorName) => {
    const { id } = await ctx.params;
    const body = await req.json().catch(() => null);
    if (!body) return fail("بيانات غير صحيحة");

    const order = await db.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) return fail("الطلب غير موجود", 404);

    const updates: Record<string, unknown> = {};
    const events: { status: string; note?: string }[] = [];
    let stockChanged = false;

    // ===== الحالة =====
    if (body.status !== undefined) {
      const next = String(body.status) as OrderStatus;
      if (!ORDER_STATUSES.includes(next)) return fail("حالة غير معروفة");

      if (next !== order.status) {
        // منطق المخزون — بدون ازدواج
        const wasActive = order.stockApplied;
        const willBeActive = STOCK_ACTIVE.includes(next) || next === "returned";

        if (!wasActive && willBeActive) {
          // خصم المخزون لأول مرة
          for (const item of order.items) {
            if (!item.productId) continue;
            await db.product.update({
              where: { id: item.productId },
              data: { quantity: { decrement: item.qty } },
            });
            await db.stockMovement.create({
              data: {
                productId: item.productId,
                type: "order-deduct",
                quantity: -item.qty,
                reason: `خصم للطلب ${order.id}`,
                orderId: order.id,
                createdBy: actorName,
              },
            });
          }
          updates.stockApplied = true;
          stockChanged = true;
        } else if (wasActive && (next === "cancelled" || next === "returned")) {
          // استرجاع المخزون
          for (const item of order.items) {
            if (!item.productId) continue;
            await db.product.update({
              where: { id: item.productId },
              data: { quantity: { increment: item.qty } },
            });
            await db.stockMovement.create({
              data: {
                productId: item.productId,
                type: next === "cancelled" ? "cancel-restore" : "return-restore",
                quantity: item.qty,
                reason: `استرجاع للطلب ${order.id} (${next === "cancelled" ? "ملغي" : "مرتجع"})`,
                orderId: order.id,
                createdBy: actorName,
              },
            });
          }
          updates.stockApplied = false;
          stockChanged = true;
        }

        // الدفع عند التسليم → مدفوع
        if (next === "delivered" && order.paymentMethod === "cod") {
          updates.paymentStatus = "paid";
        }
        // المرتجع → مسترد
        if (next === "returned") {
          updates.paymentStatus = "refunded";
        }

        updates.status = next;
        events.push({
          status: next,
          note: String(body.statusNote ?? "").trim() || undefined,
        });

        if (next === "cancelled") {
          await db.notification.create({
            data: {
              type: "alert",
              title: "تم إلغاء طلب",
              body: `الطلب ${order.id} أُلغي بواسطة ${actorName}${body.statusNote ? ` — السبب: ${body.statusNote}` : ""}.`,
              link: `#/admin/orders/${order.id}`,
            },
          });
        }
        if (next === "returned") {
          await db.notification.create({
            data: {
              type: "alert",
              title: "مرتجع جديد",
              body: `الطلب ${order.id} سُجّل كمرتجع — تم استرجاع الكمية للمخزون.`,
              link: `#/admin/orders/${order.id}`,
            },
          });
        }
      }
    }

    // ===== حالة الدفع =====
    if (body.paymentStatus !== undefined) {
      const ps = String(body.paymentStatus);
      if (!["pending", "paid", "refunded"].includes(ps)) return fail("حالة دفع غير معروفة");
      if (ps !== order.paymentStatus) {
        updates.paymentStatus = ps;
        events.push({ status: order.status, note: `تحديث حالة الدفع إلى «${ps === "paid" ? "مدفوع" : ps === "pending" ? "معلق" : "مسترد"}»` });
        if (ps === "paid") {
          await db.notification.create({
            data: {
              type: "payment",
              title: "دفعة مؤكدة",
              body: `تم تحصيل قيمة الطلب ${order.id} (${order.total} ج.م).`,
              link: `#/admin/orders/${order.id}`,
            },
          });
        }
      }
    }

    // ===== ملاحظات داخلية =====
    if (body.internalNotes !== undefined) {
      updates.internalNotes = String(body.internalNotes).trim() || null;
    }

    if (Object.keys(updates).length === 0) return ok({ success: true, unchanged: true });

    await db.order.update({ where: { id }, data: updates });
    for (const ev of events) {
      await db.orderEvent.create({ data: { orderId: id, status: ev.status, note: ev.note } });
    }

    return ok({ success: true, stockChanged });
  });
}
