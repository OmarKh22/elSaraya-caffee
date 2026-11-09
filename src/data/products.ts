import type { Product } from "@/lib/types";

/**
 * بيانات منتجات بن السرايا — بيانات عرض واقعية.
 * بنية البيانات مهيّأة لربط واجهة برمججات حقيقية لاحقاً.
 */
export const products: Product[] = [
  {
    id: "turki-sada",
    name: "بن تركي سادة",
    shortDescription: "تحميص متوسط الغامق ورغوة كريمية ثابتة، للمحبين الكلاسيك.",
    description:
      "بن السرايا التركي السادة يُحمَّص على مراحل متأنية ليمنحك رغوة كريمية ثابتة ومذاقاً متوازناً لا يطغى على المرارة ولا على الحلاوة. مثالي لفنجان الصباح أو قعدة العصاري مع الصحاب. يُقدَّم مطحوناً ناعماً جاهزاً للتحضير على أصول الطريقة، أو حبوباً كاملة لمن يفضّل الطحن الطازج.",
    category: "turkish",
    basePrice: 95,
    oldPrice: 115,
    image: "/images/products/turki-sada.jpg",
    gallery: [
      "/images/products/turki-sada.jpg",
      "/images/products/turki-wast.jpg",
      "/images/products/turki-mawagoj.jpg",
    ],
    rating: 4.8,
    reviewsCount: 214,
    popularity: 98,
    bestSeller: true,
    inStock: true,
    type: "coffee",
    roastLevel: "وسط",
    notes: ["رغوة كريمية", "مذاق متوازن", "لمسة كراميل خفيفة"],
  },
  {
    id: "turki-mawagoj",
    name: "بن تركي محوج",
    shortDescription: "هيل فاخر وبهارات مختارة تعطي عطراً يفتح النفس.",
    description:
      "خلطة المحوج عندنا مش أي خلط؛ بن مختار يتحمّص بعناية ثم يُمحَّج بنسب مدروسة من الهيل الفاخر والبهارات المختارة، فتطلع الرشفة عطرها سابق لمذاقها. قهوة تليق بمجالس الضيافة وكنه البلد الأصيلة، وكوب واحد مش هيكفي.",
    category: "turkish",
    basePrice: 110,
    image: "/images/products/turki-mawagoj.jpg",
    gallery: [
      "/images/products/turki-mawagoj.jpg",
      "/images/products/mawagoj-makhsos.jpg",
      "/images/products/turki-sada.jpg",
    ],
    rating: 4.9,
    reviewsCount: 187,
    popularity: 95,
    bestSeller: true,
    inStock: true,
    type: "coffee",
    roastLevel: "وسط",
    notes: ["عطر هيل فاخر", "دفء البهارات", "حلاوة طبيعية"],
  },
  {
    id: "turki-wast",
    name: "بن تركي وسط",
    shortDescription: "وسط التحميص: اعتدال كامل بين المرارة والحلاوة.",
    description:
      "للي بيحبوا الاعتدال في كل حاجة؛ بن تركي بخبطة تحميص وسط تحافظ على توازن المذاق بين مرارة خفيفة محببة وحلاوة لطيفة، مع رغوة كريمية بتستنى الفنجان يبردش. اختيار يومي مضمون لكل الأذواق.",
    category: "turkish",
    basePrice: 90,
    image: "/images/products/turki-wast.jpg",
    gallery: [
      "/images/products/turki-wast.jpg",
      "/images/products/turki-sada.jpg",
    ],
    rating: 4.6,
    reviewsCount: 132,
    popularity: 82,
    inStock: true,
    type: "coffee",
    roastLevel: "وسط",
    notes: ["توازن مثالي", "رشفة ناعمة", "مناسب لكل الأذواق"],
  },
  {
    id: "mawagoj-makhsos",
    name: "بن محوج مخصوص",
    shortDescription: "خلطة السرايا الخاصة؛ عطر فخم يستاهل المناسبات.",
    description:
      "توقيع بن السرايا في المحوج؛ خلطة مخصوصة بن ناعم وبهارات مختارة بعناية على أصول الوصفة الأصيلة، تديك عطراً فخماً يملى المكان ومذاقاً مايتنسيش. مثالي للمناسبات والعزائم وضيافة العرايس.",
    category: "mawagoj",
    basePrice: 135,
    image: "/images/products/mawagoj-makhsos.jpg",
    gallery: [
      "/images/products/mawagoj-makhsos.jpg",
      "/images/products/turki-mawagoj.jpg",
    ],
    rating: 4.9,
    reviewsCount: 98,
    popularity: 88,
    inStock: true,
    type: "coffee",
    roastLevel: "وسط",
    notes: ["خلطة توقيع", "عطر استثنائي", "فخامة المناسبات"],
  },
  {
    id: "brazil",
    name: "بن برازيلي",
    shortDescription: "قوام كثيف ومذاق شوكولاتة بنَّي دافئ.",
    description:
      "من أشهر بن العالم؛ حبوب برازيلية بتحميص مضبوط تمنحك قواماً كثيفاً ونكهة شوكولاتة دافئة مع لمسة مكسرات. يشرب سادة أو يتحضّر إسبريسو، وفي الحالتين النتيجة كوب يجنن.",
    category: "plain",
    basePrice: 125,
    image: "/images/products/brazil.jpg",
    gallery: [
      "/images/products/brazil.jpg",
      "/images/products/espresso-italiano.jpg",
    ],
    rating: 4.7,
    reviewsCount: 156,
    popularity: 86,
    inStock: true,
    type: "coffee",
    roastLevel: "وسط",
    notes: ["شوكولاتة دافئة", "قوام كثيف", "لمسة مكسرات"],
  },
  {
    id: "colombia",
    name: "بن كولومبي",
    shortDescription: "حمضية مشرقة وحلاوة كراميلية أنيقة.",
    description:
      "بن كولومبي المختار بتحميص فاتح لمحبي النكهات المشرقة؛ حمضية لطيفة محببة وحلاوة كراميلية أنيقة مع لمسة فواكه. تجربة مختلفة تماماً لعشاق القهوة المختصة.",
    category: "plain",
    basePrice: 145,
    image: "/images/products/colombia.jpg",
    gallery: [
      "/images/products/colombia.jpg",
      "/images/products/light-roast.jpg",
    ],
    rating: 4.8,
    reviewsCount: 121,
    popularity: 80,
    isNew: true,
    inStock: true,
    type: "coffee",
    roastLevel: "فاتح",
    notes: ["حمضية مشرقة", "حلاوة كراميل", "لمسة فواكه"],
  },
  {
    id: "espresso-italiano",
    name: "إسبريسو إيطالي",
    shortDescription: "كريمة ذهبية كثيفة وقوام يليق بالمحترفين.",
    description:
      "خلطة إسبريسو على الطريقة الإيطالية؛ تحميص غامق يعطيك كريمة ذهبية كثيفة وقواماً مركزاً ونكهة عميقة ما بتتكررش. شوت صبح أو كابتشينو بعد الضهر — في كل الحالات أنت في إيطاليا.",
    category: "espresso",
    basePrice: 150,
    image: "/images/products/espresso-italiano.jpg",
    gallery: [
      "/images/products/espresso-italiano.jpg",
      "/images/products/dark-roast.jpg",
    ],
    rating: 4.9,
    reviewsCount: 203,
    popularity: 93,
    bestSeller: true,
    inStock: true,
    type: "coffee",
    roastLevel: "غامق",
    notes: ["كريمة كثيفة", "نكهة عميقة", "قوام مركز"],
  },
  {
    id: "arabic-qahwa",
    name: "قهوة عربية",
    shortDescription: "ذهبية اللون، بلمسة زعفران وهيل تليق بالكرم.",
    description:
      "قهوة عربية على أصول الضيافة؛ لونها ذهبي صافي وعطرها زعفران وهيل يسبق الترحيب. تتغرف من الدلة وتتقدّم للضيف الأولان، لأن الكرم المصري بيبدأ من الفنجان ده.",
    category: "arabic",
    basePrice: 115,
    image: "/images/products/arabic-qahwa.jpg",
    gallery: [
      "/images/products/arabic-qahwa.jpg",
      "/images/products/dallah-copper.jpg",
    ],
    rating: 4.8,
    reviewsCount: 167,
    popularity: 91,
    bestSeller: true,
    inStock: true,
    type: "coffee",
    roastLevel: "فاتح",
    notes: ["لون ذهبي", "زعفران وهيل", "ضيافة أصيلة"],
  },
  {
    id: "light-roast",
    name: "بن فاتح",
    shortDescription: "تحميص فاتح يحافظ على النكهات الزهرية الرقيقة.",
    description:
      "للمحبيين بتوع النكهات الرقيقة؛ تحميص فاتح بيحافظ على الحمضية المشرقة واللمسات الزهرية في الحبوب. قهوة نهاردة مش امبارح — نضارة في كل رشفة.",
    category: "plain",
    basePrice: 100,
    image: "/images/products/light-roast.jpg",
    gallery: [
      "/images/products/light-roast.jpg",
      "/images/products/colombia.jpg",
    ],
    rating: 4.5,
    reviewsCount: 76,
    popularity: 70,
    inStock: true,
    type: "coffee",
    roastLevel: "فاتح",
    notes: ["نكهات زهرية", "حمضية حية", "رشفة منعشة"],
  },
  {
    id: "dark-roast",
    name: "بن غامق",
    shortDescription: "تحميص غامق جرأة كاملة ومرارة محببة.",
    description:
      "للي بيدوروا على الجرأة؛ تحميص غامق يعطي مرارة محببة وقواماً ثقيلاً ونكهة كراميل محروق عنيدة. قهوة تقول لك هنا أنا، وتفضل معاك لآخر رشفة.",
    category: "plain",
    basePrice: 105,
    image: "/images/products/dark-roast.jpg",
    gallery: [
      "/images/products/dark-roast.jpg",
      "/images/products/espresso-italiano.jpg",
    ],
    rating: 4.7,
    reviewsCount: 143,
    popularity: 78,
    inStock: true,
    type: "coffee",
    roastLevel: "غامق",
    notes: ["مرارة محببة", "قوام ثقيل", "كراميل محروق"],
  },
  {
    id: "dallah-copper",
    name: "دلة قهوة نحاسية فاخرة",
    shortDescription: "صناعة يدوية بلمعة تدوم، تليق بمجلس الضيافة.",
    description:
      "دلة نحاسية بلمسة الذهب، مصنوعة بعناية لتدوم معك سنين؛ توزع الحرارة بانتظام فتحافظ على القهوة سخنية أطول، وشكلها بيحكي فخامة قبل ما تتغرف أول غرفة. قطعة تتحط في الصدارة مش في الدواليب.",
    category: "accessories",
    basePrice: 850,
    image: "/images/products/dallah-copper.jpg",
    gallery: [
      "/images/products/dallah-copper.jpg",
      "/images/products/cups-set.jpg",
    ],
    rating: 4.9,
    reviewsCount: 64,
    popularity: 75,
    inStock: true,
    type: "accessory",
    notes: ["نحاس أصلي", "حفظ حرارة أطول", "تصميم فخم"],
  },
  {
    id: "cups-set",
    name: "طقم فناجين قهوة مذهّب",
    shortDescription: "ستة فناجين بحواف ذهبية تكمل ضيافتك.",
    description:
      "طقم من ستة فناجين قهوة بحواف مذهّبة وتصميم يليق بالتراث؛ رفيع في الإيد، أنيق على الترابيزة، وبيكمّل أي دلة بأدب. هدية مثالية لكل بيت بيحترم القهوة.",
    category: "accessories",
    basePrice: 380,
    image: "/images/products/cups-set.jpg",
    gallery: [
      "/images/products/cups-set.jpg",
      "/images/products/arabic-qahwa.jpg",
    ],
    rating: 4.7,
    reviewsCount: 89,
    popularity: 72,
    inStock: true,
    type: "accessory",
    notes: ["ستة فناجين", "حواف مذهّبة", "هدية أنيقة"],
  },
  {
    id: "hand-grinder",
    name: "مطحنة بن يدوية نحاسية",
    shortDescription: "طحن طازج في كل مرة، بعصرية ما بتقديش.",
    description:
      "مطحنة يدوية بجسم نحاسي فخم وأسنان ستانلس ستيل؛ طحن طازج في كل مرة بيفرق في المذاق فعلاً. للناس اللي بتحضّر قهوتها كأنها طقوس، مش مجرد مشروب.",
    category: "accessories",
    basePrice: 520,
    image: "/images/products/hand-grinder.jpg",
    gallery: [
      "/images/products/hand-grinder.jpg",
      "/images/products/brazil.jpg",
    ],
    rating: 4.8,
    reviewsCount: 57,
    popularity: 68,
    inStock: true,
    type: "accessory",
    notes: ["طحن قابل للضبط", "ستانلس ستيل", "جسم نحاسي"],
  },
];

export const getProduct = (id: string): Product | undefined =>
  products.find((p) => p.id === id);

export const relatedProducts = (product: Product, count = 4): Product[] => {
  const sameCategory = products.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  const others = products.filter(
    (p) => p.category !== product.category && p.id !== product.id
  );
  return [...sameCategory, ...others]
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, count);
};
