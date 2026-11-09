import type { CartItem, ResolvedCartItem } from "./types";
import { getVariantPrice } from "./format";
import { useCatalogStore } from "@/store/catalog";

/** يربط عناصر السلة ببيانات المنتجات (من قاعدة البيانات) ويحسب الأسعار */
export const resolveCart = (items: CartItem[]): ResolvedCartItem[] => {
  const resolved: ResolvedCartItem[] = [];
  const catalog = useCatalogStore.getState().products;
  for (const item of items) {
    const product = catalog.find((p) => p.id === item.productId);
    if (!product) continue;
    const unitPrice = getVariantPrice(product, item.weight);
    resolved.push({ ...item, product, unitPrice, lineTotal: unitPrice * item.qty });
  }
  return resolved;
};

export const cartCount = (items: CartItem[]): number =>
  items.reduce((sum, i) => sum + i.qty, 0);

export const cartSubtotal = (items: CartItem[]): number =>
  resolveCart(items).reduce((sum, i) => sum + i.lineTotal, 0);
