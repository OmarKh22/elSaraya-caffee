
/**
 * إشعار واتساب لطلبات الموقع — WhatsApp Business Platform Cloud API
 *
 * Environment Variables:
 *   WHATSAPP_ACCESS_TOKEN
 *   WHATSAPP_PHONE_NUMBER_ID
 *   WHATSAPP_RECIPIENT_NUMBER
 *   WHATSAPP_API_VERSION
 *   WHATSAPP_TEMPLATE_NAME
 *   WHATSAPP_TEMPLATE_LANGUAGE
 *
 * الضمانات:
 *   - الإرسال يتم من الخادم فقط بعد حفظ الطلب بنجاح.
 *   - فشل واتساب لا يؤثر على نجاح إنشاء الطلب.
 *   - منع إرسال إشعار مكرر باستخدام whatsappNotified.
 *   - إعادة whatsappNotified إلى false عند فشل طلب الإرسال.
 */

import { db } from "@/lib/db";

const RECIPIENT = (
  process.env.WHATSAPP_RECIPIENT_NUMBER ?? ""
).replace(/\D/g, "");

const RAW_VERSION = process.env.WHATSAPP_API_VERSION || "v22.0";

const API_VERSION = /^v/i.test(RAW_VERSION)
  ? RAW_VERSION
  : `v${RAW_VERSION}`;

const TEMPLATE_NAME =
  process.env.WHATSAPP_TEMPLATE_NAME || "elsaraya_new_order";

const TEMPLATE_LANGUAGE =
  process.env.WHATSAPP_TEMPLATE_LANGUAGE || "ar_EG";

/** هل بيانات واتساب مكتملة؟ */
export function whatsappConfigured(): boolean {
  return Boolean(
    process.env.WHATSAPP_ACCESS_TOKEN &&
      process.env.WHATSAPP_PHONE_NUMBER_ID &&
      RECIPIENT &&
      TEMPLATE_NAME &&
      TEMPLATE_LANGUAGE
  );
}

/** حجز إرسال الإشعار ومنع التكرار */
export async function claimWhatsAppNotification(
  orderId: string
): Promise<boolean> {
  const result = await db.order.updateMany({
    where: {
      id: orderId,
      whatsappNotified: false,
    },
    data: {
      whatsappNotified: true,
    },
  });

  return result.count > 0;
}

/** بيانات الطلب المستخدمة في Template */
type WhatsAppOrder = {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  area: string;
  governorate: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: string;
  createdAt: Date;
  items: {
    name: string;
    weightLabel: string | null;
    qty: number;
  }[];
};

/** تنسيق تفاصيل المنتجات */
function buildOrderItemsDetails(order: WhatsAppOrder): string {
  if (!order.items.length) {
    return "لا توجد تفاصيل للمنتجات";
  }

  return order.items
    .map((item) => {
      const weight = item.weightLabel
        ? ` (${item.weightLabel})`
        : "";

      return `${item.name}${weight} × ${item.qty}`;
    })
    .join("، ");
}

/** بناء متغيرات WhatsApp Template بالترتيب المعتمد */
function buildTemplateParameters(order: WhatsAppOrder) {
  const orderNumber = `#${order.id}`;

  const customerName = order.fullName || "غير محدد";

  const customerPhone = order.phone || "غير محدد";

  const totalAmount = `${order.total} EGP`;

  const orderDetails = buildOrderItemsDetails(order);

  return [
    orderNumber,
    customerName,
    customerPhone,
    totalAmount,
    orderDetails,
  ].map((value) => ({
    type: "text" as const,
    text: String(value),
  }));
}

/**
 * إرسال إشعار الطلب باستخدام WhatsApp Approved Template.
 *
 * لا يحتاج إلى وجود محادثة مفتوحة خلال آخر 24 ساعة.
 */
async function sendWhatsAppTemplate(
  order: WhatsAppOrder
): Promise<boolean> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN!;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID!;

  const controller = new AbortController();

  const timer = setTimeout(() => {
    controller.abort();
  }, 10_000);

  try {
    const url = `https://graph.facebook.com/${API_VERSION}/${phoneId}/messages`;

    const payload = {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to: RECIPIENT,
      type: "template",
      template: {
        name: TEMPLATE_NAME,
        language: {
          code: TEMPLATE_LANGUAGE,
        },
        components: [
          {
            type: "body",
            parameters: buildTemplateParameters(order),
          },
        ],
      },
    };

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error(
        "[whatsapp] رفض واتساب إرسال Template:",
        response.status,
        responseText.slice(0, 1000)
      );

      return false;
    }

    let responseData: {
      messages?: { id?: string }[];
    } = {};

    try {
      responseData = JSON.parse(responseText);
    } catch {
      // لا نعرض أي بيانات حساسة في السجلات
    }

    const messageId = responseData.messages?.[0]?.id;

    console.log(
      "[whatsapp] تم قبول طلب إرسال إشعار الطلب:",
      order.id,
      messageId ?? "message id unavailable"
    );

    return true;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * إرسال إشعار الطلب مرة واحدة فقط.
 *
 * تُستدعى بعد نجاح حفظ الطلب في قاعدة البيانات.
 * فشل واتساب لا يفشل عملية الشراء.
 */
export async function sendWhatsAppOrderNotification(
  orderId: string
): Promise<void> {
  try {
    if (!whatsappConfigured()) {
      console.warn(
        "[whatsapp] متغيرات البيئة غير مكتملة — تم تخطي الإشعار",
        orderId
      );

      return;
    }

    const order = await db.order.findUnique({
      where: {
        id: orderId,
      },
      include: {
        items: true,
      },
    });

    if (!order) {
      console.warn(
        "[whatsapp] الطلب غير موجود — تم تخطي الإشعار",
        orderId
      );

      return;
    }

    const claimed = await claimWhatsAppNotification(orderId);

    if (!claimed) {
      console.log(
        "[whatsapp] أُرسل إشعار لهذا الطلب مسبقاً — تجاهل",
        orderId
      );

      return;
    }

    const sent = await sendWhatsAppTemplate(order);

    if (!sent) {
      // إعادة إتاحة الإرسال عند فشل طلب Meta
      await db.order.update({
        where: {
          id: orderId,
        },
        data: {
          whatsappNotified: false,
        },
      });

      console.error(
        "[whatsapp] فشل إرسال إشعار الطلب — الطلب محفوظ بنجاح",
        orderId
      );
    }
  } catch (error) {
    console.error(
      "[whatsapp] خطأ أثناء إرسال إشعار الطلب — الطلب محفوظ بنجاح",
      orderId,
      error
    );

    // إعادة الحجز إلى false عند حدوث خطأ غير متوقع
    await db.order
      .updateMany({
        where: {
          id: orderId,
          whatsappNotified: true,
        },
        data: {
          whatsappNotified: false,
        },
      })
      .catch((dbError) => {
        console.error(
          "[whatsapp] تعذر إعادة ضبط حالة الإشعار",
          orderId,
          dbError
        );
      });
  }
}
