// ===== أنواع لوحة التحكم =====

export type AdminRole = "owner" | "manager" | "orders" | "inventory";

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: AdminRole;
  roleLabel: string;
}

export interface AdminCategory {
  id: string;
  name: string;
}

export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  image: string;
  category: AdminCategory;
  categoryId?: string;
  basePrice: number;
  oldPrice: number | null;
  weight500: number | null;
  weight1000: number | null;
  cost: number;
  sku: string;
  quantity: number;
  minStock: number;
  status: "draft" | "published";
  bestSeller: boolean;
  isNew: boolean;
  type: "coffee" | "accessory";
  createdAt: string;
  // تفاصيل كاملة في شاشة التحرير
  description?: string;
  gallery?: string[];
  roastLevel?: string | null;
  notes?: string[];
  popularity?: number;
}

export interface AdminOrderItem {
  id: string;
  name: string;
  weightLabel: string | null;
  grindLabel: string | null;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  cost: number;
}

export interface AdminOrderEvent {
  id: string;
  status: string;
  note: string | null;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  customerId: string;
  fullName: string;
  phone: string;
  governorate: string;
  area: string;
  address: string;
  notes: string | null;
  internalNotes: string | null;
  subtotal: number;
  discount: number;
  promoCode: string | null;
  deliveryFee: number;
  total: number;
  costTotal: number;
  paymentMethod: "cod" | "online-demo";
  paymentStatus: "pending" | "paid" | "refunded";
  status: string;
  stockApplied: boolean;
  createdAt: string;
  updatedAt: string;
  items?: AdminOrderItem[];
  events?: AdminOrderEvent[];
}

export interface AdminOrderRow {
  id: string;
  customerName: string;
  phone: string;
  governorate: string;
  itemsSummary: string[];
  itemCount: number;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: "cod" | "online-demo";
  paymentStatus: "pending" | "paid" | "refunded";
  status: string;
  createdAt: string;
}

export interface AdminCustomerRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  governorate: string;
  area: string | null;
  ordersCount: number;
  totalSpent: number;
  avgOrder: number;
  lastOrderAt: string | null;
  createdAt: string;
}

export interface AdminInventoryRow {
  id: string;
  name: string;
  sku: string;
  image: string;
  category: string;
  quantity: number;
  minStock: number;
  cost: number;
  value: number;
  state: "in" | "low" | "out";
  status: string;
}

export interface AdminMovement {
  id: string;
  productName: string;
  sku: string;
  type: string;
  quantity: number;
  reason: string;
  orderId: string | null;
  createdBy: string | null;
  createdAt: string;
}

export interface AdminPromotion {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrderValue: number;
  maxDiscount: number | null;
  startsAt: string;
  expiresAt: string;
  usageLimit: number | null;
  usedCount: number;
  active: boolean;
  expired: boolean;
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  link: string | null;
  createdAt: string;
}

export interface KpiValue {
  value: number;
  change: number | null;
}

export interface AdminStats {
  range: string;
  period: { from: string; to: string };
  kpis: {
    sales: KpiValue;
    grossProfit: KpiValue;
    orders: KpiValue;
    aov: KpiValue;
    productsCount: KpiValue;
    lowStock: KpiValue;
    customers: KpiValue;
    newOrders: KpiValue;
  };
  salesSeries: { key: string; label: string; sales: number; orders: number; profit: number }[];
  latestOrders: { id: string; customerName: string; total: number; status: string; paymentStatus: string; createdAt: string }[];
  topProducts: { name: string; qty: number; revenue: number }[];
  lowStockProducts: { name: string; quantity: number; minStock: number }[];
  statusDistribution: { status: string; label: string; count: number }[];
  topCategories: { name: string; revenue: number; orders: number }[];
}

export interface AdminReports {
  period: { from: string; to: string };
  salesSummary: {
    sales: number;
    collected: number;
    discountsTotal: number;
    deliveryFeesTotal: number;
    cogs: number;
    grossProfit: number;
    netProfit: number | null;
    ordersCount: number;
    validOrdersCount: number;
    aov: number;
  };
  productPerformance: { name: string; category: string; qty: number; revenue: number; cost: number; grossProfit: number }[];
  categoryPerformance: { name: string; qty: number; revenue: number }[];
  customerAnalytics: {
    totalCustomers: number;
    activeInPeriod: number;
    newInPeriod: number;
    returningInPeriod: number;
    repeatRate: number;
    avgSpend: number;
    topCustomers: { name: string; orders: number; spent: number; avg: number }[];
  };
  orderAnalytics: {
    byStatus: { status: string; label: string; count: number }[];
    byPayment: { method: string; label: string; count: number; total: number }[];
    delivered: number;
    cancelled: number;
    returned: number;
    aov: number;
    dailyTrend: { label: string; sales: number; orders: number }[];
  };
}

export const orderStatusLabels: Record<string, string> = {
  new: "طلب جديد",
  review: "قيد المراجعة",
  confirmed: "تم التأكيد",
  preparing: "قيد التجهيز",
  ready: "جاهز للشحن",
  shipped: "تم الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
  returned: "مرتجع",
};

export const orderStatusColors: Record<string, string> = {
  new: "bg-brand-gold/15 text-brand-darkgold border-brand-gold/40",
  review: "bg-amber-500/10 text-amber-700 border-amber-500/30",
  confirmed: "bg-sky-500/10 text-sky-700 border-sky-500/30",
  preparing: "bg-indigo-500/10 text-indigo-700 border-indigo-500/30",
  ready: "bg-violet-500/10 text-violet-700 border-violet-500/30",
  shipped: "bg-blue-600/10 text-blue-700 border-blue-600/30",
  delivered: "bg-emerald-600/10 text-emerald-700 border-emerald-600/30",
  cancelled: "bg-[#b3413b]/10 text-[#b3413b] border-[#b3413b]/30",
  returned: "bg-orange-600/10 text-orange-700 border-orange-600/30",
};

export const paymentStatusLabels: Record<string, string> = {
  pending: "معلق",
  paid: "مدفوع",
  refunded: "مسترد",
};

export const movementTypeLabels: Record<string, string> = {
  in: "وارد",
  out: "صادر",
  adjust: "تعديل",
  "order-deduct": "خصم طلب",
  "cancel-restore": "استرجاع إلغاء",
  "return-restore": "استرجاع مرتجع",
};
