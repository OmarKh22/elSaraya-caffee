import type { GrindType, Product, WeightOption } from "./types";

/** أرقام عربية مصرية (٠١٢٣٤٥٦٧٨٩) */
export const formatNumber = (n: number): string =>
  new Intl.NumberFormat("ar-EG").format(n);

/** سعر بالجنيه المصري — مثال: «٩٥ ج.م.» */
export const formatEGP = (n: number): string =>
  new Intl.NumberFormat("ar-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(n);

export const weightOptions: WeightOption[] = [250, 500, 1000];

export const weightLabel = (w: WeightOption): string =>
  w === 1000 ? "١ كيلو" : `${formatNumber(w)} جرام`;

export const weightShortLabel = (w: WeightOption): string =>
  w === 1000 ? "كيلو" : `${formatNumber(w)}جم`;

export const grindOptions: { id: GrindType; label: string; hint: string }[] = [
  { id: "whole", label: "حبوب كاملة", hint: "للطحن الطازج في البيت" },
  { id: "fine", label: "ناعم", hint: "للقهوة التركي" },
  { id: "medium", label: "وسط", hint: "للفرنش برس والقهوة المتوسطة" },
  { id: "coarse", label: "خشن", hint: "للقهوة العربية والكناك" },
];

export const grindLabel = (g: GrindType): string =>
  grindOptions.find((o) => o.id === g)?.label ?? "";

/** سعر الوزن المختار — يتجاوز بالسعر المخصص إن وُجد */
export const getVariantPrice = (product: Product, weight?: WeightOption): number => {
  if (product.type !== "coffee" || !weight) return product.basePrice;
  if (weight === 250) return product.basePrice;
  if (weight === 500)
    return product.weight500 ?? Math.round(product.basePrice * 1.9);
  return product.weight1000 ?? Math.round(product.basePrice * 3.6);
};

export const cartItemKey = (
  productId: string,
  weight?: WeightOption,
  grind?: GrindType
): string => [productId, weight ?? "-", grind ?? "-"].join("|");

/** توليد رقم طلب تجريبي مثل: SRY-٢٠٢٦-٤٨٢٩١٣ */
export const generateOrderId = (): string => {
  const digits = Math.floor(100000 + Math.random() * 900000);
  return `SRY-2026-${digits}`;
};

export const egPhoneIsValid = (phone: string): boolean =>
  /^01[0125][0-9]{8}$/.test(phone.replace(/\s/g, ""));
