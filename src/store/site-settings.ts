"use client";

import { create } from "zustand";
import { demoReviews } from "@/data/reviews";
import { governorates as fallbackGovernorates } from "@/data/governorates";

export interface SiteTestimonial {
  id: string;
  name: string;
  city: string;
  rating: number;
  text: string;
  product: string;
}

export interface SiteSettings {
  storeName: string;
  heroBadge: string;
  heroTitle: string;
  heroHeadline: string;
  heroDescription: string;
  ctaTitle: string;
  ctaDescription: string;
  testimonials: SiteTestimonial[];
  testimonialsNote: string;
  deliveryGovernorates: { name: string; fee: number }[];
  estimatedDeliveryTime: string;
  codEnabled: boolean;
  onlineDemoEnabled: boolean;
  loaded: boolean;
}

/** إعدادات الموقع العامة — يعدلها صاحب المتجر من لوحة التحكم */
export const useSiteSettings = create<SiteSettings>((set) => ({
  storeName: "بن السرايا",
  heroBadge: "قهوة مصرية فاخرة — بضيافة أهل الدار",
  heroTitle: "بن السرايا",
  heroHeadline: "أصالة المذاق وعراقة الحكاية",
  heroDescription:
    "من أجود حبوب البن، وبخبرة تحميص تجمع بين الأصالة والجودة، نقدم لك قهوة تجعل لكل رشفة حكاية.",
  ctaTitle: "خلي للقهوة حكاية مع بن السرايا",
  ctaDescription:
    "اطلب دلوقتي، وخلي مجلسك يستاهل — قهوة تُحضَّر بحب وتوصلك بعناية، أينما كنت في مصر.",
  testimonials: demoReviews,
  testimonialsNote: "آراء عرض توضيحية — تُستبدل بآراء العملاء الفعلية عند توفرها.",
  deliveryGovernorates: fallbackGovernorates,
  estimatedDeliveryTime: "من ٢ إلى ٥ أيام عمل حسب المحافظة",
  codEnabled: true,
  onlineDemoEnabled: true,
  loaded: false,
}));

export const loadSiteSettings = async () => {
  try {
    const res = await fetch("/api/settings", { cache: "no-store" });
    if (!res.ok) throw new Error("failed");
    const { settings } = await res.json();
    useSiteSettings.setState((prev) => ({
      heroBadge: settings.website?.heroBadge ?? prev.heroBadge,
      heroTitle: settings.website?.heroTitle ?? prev.heroTitle,
      heroHeadline: settings.website?.heroHeadline ?? prev.heroHeadline,
      heroDescription: settings.website?.heroDescription ?? prev.heroDescription,
      ctaTitle: settings.website?.ctaTitle ?? prev.ctaTitle,
      ctaDescription: settings.website?.ctaDescription ?? prev.ctaDescription,
      testimonials: settings.website?.testimonials?.length
        ? settings.website.testimonials
        : prev.testimonials,
      testimonialsNote: settings.website?.testimonialsNote ?? prev.testimonialsNote,
      deliveryGovernorates: settings.delivery?.governorates?.length
        ? settings.delivery.governorates
        : prev.deliveryGovernorates,
      estimatedDeliveryTime: settings.delivery?.estimatedTime ?? prev.estimatedDeliveryTime,
      codEnabled: settings.payment?.cod ?? true,
      onlineDemoEnabled: settings.payment?.onlineDemo ?? true,
      loaded: true,
    }));
  } catch {
    useSiteSettings.setState({ loaded: true });
  }
};
