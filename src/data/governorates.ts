/** محافظات مصر مع رسوم التوصيل بالجنيه المصري */
export const governorates: { name: string; fee: number }[] = [
  { name: "القاهرة", fee: 50 },
  { name: "الجيزة", fee: 50 },
  { name: "القليوبية", fee: 55 },
  { name: "الإسكندرية", fee: 60 },
  { name: "الدقهلية", fee: 60 },
  { name: "الشرقية", fee: 60 },
  { name: "الغربية", fee: 60 },
  { name: "المنوفية", fee: 60 },
  { name: "البحيرة", fee: 65 },
  { name: "كفر الشيخ", fee: 65 },
  { name: "دمياط", fee: 65 },
  { name: "بورسعيد", fee: 65 },
  { name: "الإسماعيلية", fee: 65 },
  { name: "السويس", fee: 65 },
  { name: "الفيوم", fee: 70 },
  { name: "بني سويف", fee: 70 },
  { name: "المنيا", fee: 75 },
  { name: "أسيوط", fee: 75 },
  { name: "سوهاج", fee: 75 },
  { name: "قنا", fee: 75 },
  { name: "الأقصر", fee: 80 },
  { name: "أسوان", fee: 80 },
  { name: "البحر الأحمر", fee: 85 },
  { name: "مطروح", fee: 85 },
  { name: "الوادي الجديد", fee: 90 },
  { name: "شمال سيناء", fee: 90 },
  { name: "جنوب سيناء", fee: 90 },
];

export const getGovernorateFee = (name: string): number =>
  governorates.find((g) => g.name === name)?.fee ?? 70;
