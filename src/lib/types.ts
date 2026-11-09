// ===== بن السرايا — domain types =====

export type CategoryId =
  | "turkish"
  | "mawagoj"
  | "plain"
  | "arabic"
  | "espresso"
  | "accessories";

export type WeightOption = 250 | 500 | 1000;

export type GrindType = "whole" | "fine" | "medium" | "coarse";

export type RoastLevel = "فاتح" | "وسط" | "غامق";

export interface Product {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: CategoryId;
  /** EGP per 250g for coffee, unit price for accessories */
  basePrice: number;
  oldPrice?: number;
  /** أسعار أوزان اختيارية تتجاوز المعادلة الافتراضية */
  weight500?: number;
  weight1000?: number;
  image: string;
  gallery: string[];
  rating: number;
  reviewsCount: number;
  /** 0–100, used for "الأكثر طلباً" sorting */
  popularity: number;
  bestSeller?: boolean;
  isNew?: boolean;
  inStock: boolean;
  type: "coffee" | "accessory";
  roastLevel?: RoastLevel;
  notes: string[];
}

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
  image: string;
}

export interface CartItem {
  /** productId | weight | grind — unique per variant configuration */
  key: string;
  productId: string;
  weight?: WeightOption;
  grind?: GrindType;
  qty: number;
}

export interface ResolvedCartItem extends CartItem {
  product: Product;
  unitPrice: number;
  lineTotal: number;
}

export type PaymentMethod = "cod" | "online-demo";

export interface CustomerInfo {
  fullName: string;
  phone: string;
  governorate: string;
  area: string;
  address: string;
  notes?: string;
}

export interface OrderItemSnapshot {
  name: string;
  weightLabel?: string;
  grindLabel?: string;
  qty: number;
  lineTotal: number;
  image: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: CustomerInfo;
  items: OrderItemSnapshot[];
  subtotal: number;
  discount?: number;
  promoCode?: string | null;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
}

export interface Review {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  product: string;
}

export type Route =
  | { page: "home" }
  | { page: "products"; category?: CategoryId; query?: string }
  | { page: "product"; id: string }
  | { page: "cart" }
  | { page: "checkout" }
  | { page: "order"; id: string }
  /* لوحة التحكم */
  | { page: "admin-login" }
  | { page: "admin-dashboard" }
  | { page: "admin-products" }
  | { page: "admin-product-new" }
  | { page: "admin-product-edit"; id: string }
  | { page: "admin-orders" }
  | { page: "admin-order"; id: string }
  | { page: "admin-inventory" }
  | { page: "admin-customers" }
  | { page: "admin-customer"; id: string }
  | { page: "admin-reports" }
  | { page: "admin-promotions" }
  | { page: "admin-settings" }
  | { page: "admin-notifications" };
