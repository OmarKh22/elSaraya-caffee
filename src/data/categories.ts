import type { Category } from "@/lib/types";

export const categories: Category[] = [
  {
    id: "turkish",
    name: "بن تركي",
    tagline: "رغوة كريمية ومذاق متوازن يليق بمجالسكم",
    image: "/images/categories/turkish.jpg",
  },
  {
    id: "mawagoj",
    name: "بن محوج",
    tagline: "عطر الهيل والبهارات على أصول الطريقة",
    image: "/images/categories/mawagoj.jpg",
  },
  {
    id: "plain",
    name: "بن سادة",
    tagline: "حبوب مختارة بخبطة تحميص مضبوطة",
    image: "/images/categories/plain.jpg",
  },
  {
    id: "arabic",
    name: "قهوة عربية",
    tagline: "ضيافة أصيلة بلون الذهب وزعفران الفجر",
    image: "/images/categories/arabic.jpg",
  },
  {
    id: "espresso",
    name: "قهوة إسبريسو",
    tagline: "كريمة كثيفة ونكهة مركزة للمدمنين",
    image: "/images/categories/espresso.jpg",
  },
  {
    id: "accessories",
    name: "مستلزمات القهوة",
    tagline: "دلال وفناجين وتحضير يليق بالفخامة",
    image: "/images/categories/accessories.jpg",
  },
];

export const categoryName: Record<Category["id"], string> = {
  turkish: "بن تركي",
  mawagoj: "بن محوج",
  plain: "بن سادة",
  arabic: "قهوة عربية",
  espresso: "قهوة إسبريسو",
  accessories: "مستلزمات القهوة",
};
