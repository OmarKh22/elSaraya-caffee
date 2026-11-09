/**
 * بيانات أولية واقعية لبن السرايا (بيانات تجريبية فقط)
 * تشغيل: npx prisma db seed
 *
 * ⚠️ تحذير: السكربت يمسح كل البيانات الموجودة في الجداول قبل التهيئة.
 *   - لا تشغّله أبداً على قاعدة بيانات تحتوي بيانات حقيقية.
 *   - عند وجود بيانات، يطلب تأكيداً صريحاً بكتابة CONFIRM-SEED.
 *   - للتشغيل غير التفاعلي (CI/أتمتة) على قاعدة فارغة: SEED_FORCE=1
 *   - كلمة مرور حسابات الدمو: «سرايا2026» — لأغراض العرض فقط،
 *     ويجب تغييرها قبل الإنتاج.
 */
import { PrismaClient } from "@prisma/client";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "process";
import { hashPassword } from "../src/lib/auth-hash";
import { products as staticProducts } from "../src/data/products";
import { demoReviews } from "../src/data/reviews";

const db = new PrismaClient();

// مولد عشوائي ثابت البذرة — نفس البيانات في كل تشغيل
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261102);
const randInt = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T>(arr: T[]): T => arr[Math.floor(rand() * arr.length)];

const governorateFees: Record<string, number> = {
  القاهرة: 50, الجيزة: 50, القليوبية: 55, الإسكندرية: 60, الدقهلية: 60, الشرقية: 60,
  الغربية: 60, المنوفية: 60, البحيرة: 65, "كفر الشيخ": 65, دمياط: 65, بورسعيد: 65,
  الإسماعيلية: 65, السويس: 65, الفيوم: 70, "بني سويف": 70, المنيا: 75, أسيوط: 75,
  سوهاج: 75, قنا: 75, الأقصر: 80, أسوان: 80, "البحر الأحمر": 85, مطروح: 85,
  "الوادي الجديد": 90, "شمال سيناء": 90, "جنوب سيناء": 90,
};
const govNames = Object.keys(governorateFees);

const customerNames = [
  "أحمد محمد عبد الله", "سلمى عبد الرحمن", "محمد رأفت سيد", "نهى كمال حسن", "عمر الشاذلي",
  "فاطمة الزهراء محمود", "محمود السيد علي", "مريم فؤاد", "كريم عبد العزيز", "هدى إبراهيم",
  "طارق منصور", "أسماء حلمي", "يوسف الشريف", "دعاء صابر", "حسن علي حسن",
  "شيماء عادل", "إسلام رمضان", "نورهان جمال", "عمرو دياب محمد", "رنا سامح",
  "خالد الشناوي", "منى عبد الغني", "أحمد شوقي", "لبنى فاروق", "مصطفى كامل",
  "إيمان طه", "سيد إبراهيم", "ولاء مرسي", "هاني البنا", "أماني رشاد",
  "شريف الديب", "ندى أشرف",
];
const areasByGov: Record<string, string[]> = {
  القاهرة: ["مدينة نصر", "المعادي", "مصر الجديدة", "التجمع الخامس", "وسط البلد", "الزمالك", "العباسية"],
  الجيزة: ["الدقي", "المهندسين", "6 أكتوبر", "الهرم", "فيصل", "الشيخ زايد"],
  الإسكندرية: ["سموحة", "العجمي", "سيدي جابر", "منتزه", "محرم بك"],
};
const areaFor = (gov: string) =>
  areasByGov[gov] ? pick(areasByGov[gov]) : pick(["وسط المدينة", "حي أول", "حي ثان", "المنطقة الأولى"]);

const skuPrefix: Record<string, string> = {
  turkish: "TRK", mawagoj: "MWJ", plain: "SDA", arabic: "ARB", espresso: "ESP", accessories: "ACC",
};

/** فحص: هل تحتوي قاعدة البيانات على أي سجلات؟ */
async function databaseHasData(): Promise<boolean> {
  const [admins, categories, customers, orders, products] = await Promise.all([
    db.adminUser.count(), db.category.count(), db.customer.count(), db.order.count(), db.product.count(),
  ]);
  return (admins + categories + customers + orders + products) > 0;
}

/**
 * بوابة الأمان: التهيئة تمسح كل البيانات الموجودة.
 * - قاعدة فارغة: نفّذ مباشرة.
 * - قاعدة فيها بيانات + SEED_FORCE=1: نفّذ مع تحذير (لأتمتة الدمو عمداً).
 * - قاعدة فيها بيانات + جلسة تفاعلية: اطلب تأكيداً صريحاً (CONFIRM-SEED).
 * - قاعدة فيها بيانات + جلسة غير تفاعلية: أوقف التنفيذ فوراً.
 */
async function authorizeDestructiveCleanup(): Promise<boolean> {
  if (!(await databaseHasData())) return true;

  if (process.env.SEED_FORCE === "1") {
    console.warn("⚠ SEED_FORCE=1 — سيتم مسح البيانات الموجودة بدون تأكيد تفاعلي!");
    return true;
  }

  if (!stdin.isTTY) {
    console.error("⛔ تحتوي قاعدة البيانات على سجلات — التهيئة التلقائية أُلغيت (وليست جلسة تفاعلية).\n  للتأكيد اليدوي شغّل الأمر تفاعلياً، أو استخدم SEED_FORCE=1 عمداً.");
    return false;
  }

  const rl = createInterface({ input: stdin, output: stdout });
  console.warn("⚠️ قاعدة البيانات تحتوي بيانات موجودة — سيتم مسحها بالكامل!");
  const answer = (await rl.question("  لكتابة التأكيد اكتب CONFIRM-SEED تماماً (أي شيء آخر للإلغاء): ")).trim();
  rl.close();
  if (answer !== "CONFIRM-SEED") {
    console.log("✋ تم الإلغاء — لم تُمسح أي بيانات.");
    return false;
  }
  return true;
}

async function main() {
  console.log("🌱 بدء تهيئة بيانات بن السرايا...");

  // ===== بوابة الأمان ثم التنظيف =====
  if (!(await authorizeDestructiveCleanup())) return;
  await db.$transaction([
    db.notification.deleteMany(), db.stockMovement.deleteMany(), db.orderEvent.deleteMany(),
    db.orderItem.deleteMany(), db.order.deleteMany(), db.session.deleteMany(),
    db.customer.deleteMany(), db.product.deleteMany(), db.category.deleteMany(),
    db.promotion.deleteMany(), db.setting.deleteMany(), db.adminUser.deleteMany(),
  ]);

  // ===== مستخدمو لوحة التحكم =====
  const pass = hashPassword("سرايا2026");
  await db.adminUser.createMany({
    data: [
      { username: "owner", name: "أحمد السراوي", role: "owner", passwordHash: pass },
      { username: "manager", name: "مريم فؤاد", role: "manager", passwordHash: pass },
      { username: "orders", name: "كريم عبد العزيز", role: "orders", passwordHash: pass },
      { username: "stock", name: "سعاد مختار", role: "inventory", passwordHash: pass },
    ],
  });
  console.log("✓ مستخدمو لوحة التحكم (owner / manager / orders / stock)");
  console.warn("⚠️ كلمة مرور حسابات الدمو: «سرايا2026» — بيانات تجريبية فقط. غيّرها قبل الاستخدام الإنتاجي.");

  // ===== الأقسام =====
  const categories = [
    { id: "turkish", name: "بن تركي", tagline: "رغوة كريمية ومذاق متوازن يليق بمجالسكم", image: "/images/categories/turkish.jpg" },
    { id: "mawagoj", name: "بن محوج", tagline: "عطر الهيل والبهارات على أصول الطريقة", image: "/images/categories/mawagoj.jpg" },
    { id: "plain", name: "بن سادة", tagline: "حبوب مختارة بخبطة تحميص مضبوطة", image: "/images/categories/plain.jpg" },
    { id: "arabic", name: "قهوة عربية", tagline: "ضيافة أصيلة بلون الذهب وزعفران الفجر", image: "/images/categories/arabic.jpg" },
    { id: "espresso", name: "قهوة إسبريسو", tagline: "كريمة كثيفة ونكهة مركزة للمدمنين", image: "/images/categories/espresso.jpg" },
    { id: "accessories", name: "مستلزمات القهوة", tagline: "دلال وفناجين وتحضير يليق بالفخامة", image: "/images/categories/accessories.jpg" },
  ];
  for (const c of categories) await db.category.create({ data: c });

  // ===== المنتجات =====
  // مخزون حالي: منتجان منخفضان وواحد منتهٍ لإظهار التنبيهات
  const lowStockMap: Record<string, { qty: number; min: number }> = {
    "turki-wast": { qty: 4, min: 10 },
    "mawagoj-makhsos": { qty: 3, min: 8 },
    colombia: { qty: 0, min: 6 },
  };
  let idx = 1;
  const productMap: Record<string, { id: string; basePrice: number; cost: number; type: string; name: string }> = {};
  for (const p of staticProducts) {
    const low = lowStockMap[p.id];
    const cost = Math.round(p.basePrice * (p.type === "coffee" ? 0.55 + rand() * 0.08 : 0.5 + rand() * 0.05));
    const qty = low ? low.qty : p.type === "coffee" ? randInt(28, 140) : randInt(6, 22);
    const created = await db.product.create({
      data: {
        slug: p.id,
        name: p.name,
        shortDescription: p.shortDescription,
        description: p.description,
        categoryId: p.category,
        basePrice: p.basePrice,
        oldPrice: p.oldPrice ?? null,
        cost,
        image: p.image,
        gallery: JSON.stringify(p.gallery),
        rating: p.rating,
        reviewsCount: p.reviewsCount,
        popularity: p.popularity,
        bestSeller: !!p.bestSeller,
        isNew: !!p.isNew,
        type: p.type,
        roastLevel: p.roastLevel ?? null,
        notes: JSON.stringify(p.notes),
        sku: `SRY-${skuPrefix[p.category]}-${String(idx).padStart(3, "0")}`,
        quantity: qty,
        minStock: low ? low.min : 5,
        status: "published",
        createdAt: new Date(Date.now() - (400 - idx * 7) * 24 * 60 * 60 * 1000),
      },
    });
    productMap[p.id] = { id: created.id, basePrice: p.basePrice, cost, type: p.type, name: p.name };
    // حركة المخزون الافتتاحية
    await db.stockMovement.create({
      data: {
        productId: created.id,
        type: "in",
        quantity: qty + randInt(40, 120),
        reason: "رصيد افتتاحي عند تأسيس النظام",
        createdBy: "سعاد مختار",
        createdAt: created.createdAt,
      },
    });
    idx++;
  }
  console.log(`✓ ${staticProducts.length} منتجاً + حركات افتتاحية`);

  // ===== العملاء =====
  const customers = [];
  for (let i = 0; i < customerNames.length; i++) {
    const gov = i < 12 ? pick(["القاهرة", "الجيزة", "الإسكندرية"]) : pick(govNames);
    const c = await db.customer.create({
      data: {
        name: customerNames[i],
        phone: `010${randInt(0, 2)}${randInt(10000000, 99999999)}`.slice(0, 11),
        governorate: gov,
        area: areaFor(gov),
        address: `شارع ${randInt(3, 90)} — عقار ${randInt(2, 60)} — الدور ${randInt(1, 9)}`,
        createdAt: new Date(Date.now() - randInt(20, 400) * 24 * 60 * 60 * 1000),
      },
    });
    customers.push(c);
  }
  console.log(`✓ ${customers.length} عميلاً`);

  // ===== الطلبات (عام كامل بنمو تدريجي) =====
  const statusFlow: Record<string, string[]> = {
    new: ["new"],
    review: ["new", "review"],
    confirmed: ["new", "review", "confirmed"],
    preparing: ["new", "review", "confirmed", "preparing"],
    ready: ["new", "review", "confirmed", "preparing", "ready"],
    shipped: ["new", "review", "confirmed", "preparing", "ready", "shipped"],
    delivered: ["new", "review", "confirmed", "preparing", "ready", "shipped", "delivered"],
    cancelled: ["new", "cancelled"],
    returned: ["new", "review", "confirmed", "preparing", "ready", "shipped", "delivered", "returned"],
  };

  const weightMult: Record<number, number> = { 250: 1, 500: 1.9, 1000: 3.6 };
  const grindLabels = ["حبوب كاملة", "ناعم", "وسط", "خشن"];
  const productSlugs = staticProducts.map((p) => p.id);

  let orderSeq = 1000;
  let totalOrders = 0;
  let revenue = 0;

  for (let daysAgo = 364; daysAgo >= 0; daysAgo--) {
    // احتمالية متزايدة كلما اقتربنا من اليوم (نمو)
    const p = 0.22 + 0.6 * Math.pow(1 - daysAgo / 364, 1.5);
    const r = rand();
    const count = r < p * 0.33 ? 2 : r < p ? 1 : 0;
    for (let k = 0; k < count; k++) {
      const customer = pick(customers);
      const date = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
      date.setHours(randInt(9, 22), randInt(0, 59), 0, 0);

      // الحالة حسب قدم الطلب
      let status: string;
      const s = rand();
      if (daysAgo > 14) status = s < 0.8 ? "delivered" : s < 0.9 ? "cancelled" : s < 0.95 ? "returned" : "shipped";
      else if (daysAgo > 7) status = s < 0.55 ? "delivered" : s < 0.75 ? "shipped" : s < 0.85 ? "ready" : s < 0.95 ? "cancelled" : "returned";
      else if (daysAgo > 2) status = s < 0.3 ? "delivered" : s < 0.5 ? "shipped" : s < 0.7 ? "ready" : s < 0.85 ? "preparing" : s < 0.95 ? "confirmed" : "cancelled";
      else status = s < 0.45 ? "new" : s < 0.65 ? "review" : s < 0.85 ? "confirmed" : "preparing";

      const paymentMethod = rand() < 0.86 ? "cod" : "online-demo";
      const paymentStatus =
        status === "delivered" ? "paid" :
        status === "cancelled" ? "pending" :
        status === "returned" ? "refunded" :
        paymentMethod === "online-demo" && status !== "new" ? "paid" : "pending";

      // عناصر الطلب
      const itemCount = rand() < 0.62 ? 1 : rand() < 0.85 ? 2 : 3;
      const chosen = new Set<string>();
      const items: {
        slug: string; name: string; weightLabel?: string; grindLabel?: string;
        unitPrice: number; qty: number; cost: number;
      }[] = [];
      for (let j = 0; j < itemCount; j++) {
        let slug = pick(productSlugs);
        let guard = 0;
        while (chosen.has(slug) && guard++ < 8) slug = pick(productSlugs);
        chosen.add(slug);
        const info = productMap[slug];
        let weightLabel: string | undefined;
        let grindLabel: string | undefined;
        let unitPrice = info.basePrice;
        let cost = Math.round(info.cost);
        if (info.type === "coffee") {
          const w = rand() < 0.7 ? 250 : rand() < 0.75 ? 500 : 1000;
          weightLabel = w === 1000 ? "١ كيلو" : w === 500 ? "٥٠٠ جرام" : "٢٥٠ جرام";
          grindLabel = pick(grindLabels);
          unitPrice = Math.round(info.basePrice * weightMult[w]);
          cost = Math.round(info.cost * weightMult[w]);
        }
        const qty = rand() < 0.78 ? 1 : 2;
        items.push({ slug, name: info.name, weightLabel, grindLabel, unitPrice, qty, cost });
      }

      const subtotal = items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0);
      const costTotal = items.reduce((sum, it) => sum + it.cost * it.qty, 0);

      // كود خصم أحياناً
      let discount = 0;
      let promoCode: string | null = null;
      const pr = rand();
      if (pr < 0.09 && subtotal >= 300) {
        discount = Math.min(50, Math.round(subtotal * 0.1));
        promoCode = "SARAYA50";
      } else if (pr < 0.2) {
        discount = Math.round(subtotal * 0.1);
        promoCode = "WELCOME10";
      }

      const deliveryFee = governorateFees[customer.governorate] ?? 70;
      const total = subtotal - discount + deliveryFee;
      const orderId = `SRY-${date.getFullYear()}-${orderSeq++}`;

      await db.order.create({
        data: {
          id: orderId,
          customerId: customer.id,
          fullName: customer.name,
          phone: customer.phone,
          governorate: customer.governorate,
          area: customer.area ?? "",
          address: customer.address ?? "",
          notes: rand() < 0.15 ? "برجاء الاتصال قبل التوصيل بنصف ساعة" : null,
          internalNotes: null,
          subtotal,
          discount,
          promoCode,
          deliveryFee,
          total,
          costTotal,
          paymentMethod,
          paymentStatus,
          status,
          stockApplied: ["confirmed", "preparing", "ready", "shipped", "delivered", "returned"].includes(status),
          createdAt: date,
          items: {
            create: items.map((it) => ({
              productId: productMap[it.slug].id,
              name: it.name,
              weightLabel: it.weightLabel ?? null,
              grindLabel: it.grindLabel ?? null,
              unitPrice: it.unitPrice,
              qty: it.qty,
              lineTotal: it.unitPrice * it.qty,
              cost: it.cost,
            })),
          },
          events: {
            create: statusFlow[status].map((st, i) => ({
              status: st,
              createdAt: new Date(date.getTime() + i * randInt(3, 30) * 60 * 60 * 1000),
            })),
          },
        },
      });
      totalOrders++;
      revenue += total;
    }
  }
  console.log(`✓ ${totalOrders} طلباً بإجمالي ${Math.round(revenue).toLocaleString("en")} ج.م`);

  // ===== العروض =====
  const now = new Date();
  await db.promotion.createMany({
    data: [
      {
        code: "WELCOME10", type: "percent", value: 10, minOrderValue: 150,
        startsAt: new Date(now.getTime() - 90 * 24 * 3600 * 1000),
        expiresAt: new Date(now.getTime() + 180 * 24 * 3600 * 1000),
        usageLimit: 500, usedCount: 63, active: true,
      },
      {
        code: "SARAYA50", type: "fixed", value: 50, minOrderValue: 300,
        startsAt: new Date(now.getTime() - 30 * 24 * 3600 * 1000),
        expiresAt: new Date(now.getTime() + 30 * 24 * 3600 * 1000),
        usageLimit: 100, usedCount: 21, active: true,
      },
      {
        code: "GOLD15", type: "percent", value: 15, minOrderValue: 400, maxDiscount: 100,
        startsAt: new Date(now.getTime() - 10 * 24 * 3600 * 1000),
        expiresAt: new Date(now.getTime() + 45 * 24 * 3600 * 1000),
        usageLimit: 50, usedCount: 4, active: false,
      },
    ],
  });

  // ===== الإعدادات =====
  await db.setting.createMany({
    data: [
      {
        key: "storeInfo",
        value: JSON.stringify({
          name: "بن السرايا",
          description: "قهوة مصرية فاخرة بروح أصيلة؛ من أجود حبوب البن وخبرة تحميص تجمع بين الأصالة والجودة، عشان كل رشفة تبقى حكاية تتحكي.",
          phone: "0100 000 0000",
          email: "info@binsaraya.example",
          address: "القاهرة، مصر",
          facebook: "#", instagram: "#", whatsapp: "#",
        }),
      },
      {
        key: "delivery",
        value: JSON.stringify({
          governorates: govNames.map((name) => ({ name, fee: governorateFees[name] })),
          freeDeliveryThreshold: null,
          estimatedTime: "من ٢ إلى ٥ أيام عمل حسب المحافظة",
        }),
      },
      {
        key: "payment",
        value: JSON.stringify({ cod: true, onlineDemo: true }),
      },
      {
        key: "website",
        value: JSON.stringify({
          heroBadge: "قهوة مصرية فاخرة — بضيافة أهل الدار",
          heroTitle: "بن السرايا",
          heroHeadline: "أصالة المذاق وعراقة الحكاية",
          heroDescription: "من أجود حبوب البن، وبخبرة تحميص تجمع بين الأصالة والجودة، نقدم لك قهوة تجعل لكل رشفة حكاية.",
          ctaTitle: "خلي للقهوة حكاية مع بن السرايا",
          ctaDescription: "اطلب دلوقتي، وخلي مجلسك يستاهل — قهوة تُحضَّر بحب وتوصلك بعناية، أينما كنت في مصر.",
          testimonials: demoReviews,
          testimonialsNote: "آراء عرض توضيحية — تُستبدل بآراء العملاء الفعلية عند توفرها.",
        }),
      },
    ],
  });

  // ===== إشعارات =====
  const latestOrders = await db.order.findMany({
    orderBy: { createdAt: "desc" }, take: 3,
  });
  const notifs: { type: string; title: string; body: string; link: string; read: boolean }[] = [];
  for (const o of latestOrders) {
    notifs.push({
      type: "order",
      title: "طلب جديد وارد",
      body: `الطلب ${o.id} من ${o.fullName} بقيمة ${o.total} ج.م — بانتظار المراجعة.`,
      link: `#/admin/orders/${o.id}`,
      read: false,
    });
  }
  for (const slug of ["turki-wast", "mawagoj-makhsos"]) {
    const p = await db.product.findUnique({ where: { slug } });
    if (p)
      notifs.push({
        type: "stock",
        title: "مخزون منخفض",
        body: `المنتج «${p.name}» وصل للحد الأدنى (${p.quantity} متبقٍ من ${p.minStock}).`,
        link: "#/admin/inventory",
        read: false,
      });
  }
  notifs.push({
    type: "stock",
    title: "منتج نفد من المخزون",
    body: "بن كولومبي غير متوفر حالياً — يُنصح بتسجيل كمية واردة جديدة.",
    link: "#/admin/inventory",
    read: false,
  });
  await db.notification.createMany({
    data: notifs.map((n) => ({ ...n, createdAt: new Date(Date.now() - randInt(1, 72) * 3600 * 1000) })),
  });

  console.log("✓ العروض والإعدادات والإشعارات");
  console.log("🎉 تمت التهيئة بنجاح");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
