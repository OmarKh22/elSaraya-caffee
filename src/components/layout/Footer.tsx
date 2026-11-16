"use client";

import { Clock, Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { categories } from "@/data/categories";
import { navigate } from "@/hooks/useHashRoute";

const quickLinks = [
  { label: "الرئيسية", action: () => navigate({ page: "home" }) },
  { label: "منتجاتنا", action: () => navigate({ page: "products" }) },
  { label: "سلة المشتريات", action: () => navigate({ page: "cart" }) },
  { label: "إتمام الطلب", action: () => navigate({ page: "checkout" }) },
];

export function Footer() {
  return (
    <footer
      id="contact"
      className="relative mt-auto overflow-hidden bg-brand-midnight-deep"
    >
      {/* زخرفة الخلفية */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05] pattern-arabesque-dark"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-brand-gold/60 to-transparent"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* الهوية */}
          <div className="flex flex-col gap-5">
            <Logo size={56} priority />
            <p className="max-w-xs text-sm leading-relaxed text-brand-ivory/65">
              قهوة مصرية فاخرة بروح أصيلة؛ من أجود حبوب البن وخبرة تحميص تجمع بين
              الأصالة والجودة، عشان كل رشفة تبقى حكاية تتحكي.
            </p>
            <div className="flex items-center gap-2.5">
              {[
                { icon: Facebook, label: "فيسبوك" },
                { icon: Instagram, label: "إنستغرام" },
                { icon: MessageCircle, label: "واتساب" },
              ].map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#/"
                  onClick={(e) => e.preventDefault()}
                  aria-label={label}
                  className="grid size-10 place-items-center rounded-lg border border-brand-gold/30 text-brand-ivory/75 transition-all hover:border-brand-gold hover:bg-brand-gold/10 hover:text-brand-gold"
                >
                  <Icon className="size-4.5" strokeWidth={1.6} />
                </a>
              ))}
            </div>
          </div>

          {/* روابط سريعة */}
          <nav aria-label="روابط سريعة">
            <h3 className="mb-5 font-display text-lg font-bold text-brand-gold">
              روابط سريعة
            </h3>
            <ul className="flex flex-col gap-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={link.action}
                    className="group inline-flex items-center gap-2 text-sm text-brand-ivory/70 transition-colors hover:text-brand-gold"
                  >
                    <span className="inline-block size-1 rotate-45 bg-brand-gold/60 transition-transform group-hover:rotate-[135deg]" />
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* أقسام المنتجات */}
          <nav aria-label="أقسام المنتجات">
            <h3 className="mb-5 font-display text-lg font-bold text-brand-gold">
              أقسامنا
            </h3>
            <ul className="flex flex-col gap-3">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() =>
                      navigate({ page: "products", category: cat.id })
                    }
                    className="group inline-flex items-center gap-2 text-sm text-brand-ivory/70 transition-colors hover:text-brand-gold"
                  >
                    <span className="inline-block size-1 rotate-45 bg-brand-gold/60 transition-transform group-hover:rotate-[135deg]" />
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* تواصل معنا */}
          <div>
            <h3 className="mb-5 font-display text-lg font-bold text-brand-gold">
              تواصل معنا
            </h3>
            <ul className="flex flex-col gap-4 text-sm text-brand-ivory/70">
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-brand-gold" strokeWidth={1.7} />
                <span>
                  للطلبات والاستفسارات:
                  <span className="num block text-base font-semibold text-brand-ivory" dir="ltr">
                    010 1078 8473
                  </span>
                  <span className="num block text-base font-semibold text-brand-ivory" dir="ltr">
                    045 3334 010
                  </span>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-brand-gold" strokeWidth={1.7} />
                <span className="num" dir="ltr">
                  info@binsaraya.example
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand-gold" strokeWidth={1.7} />
                <span> مصر — البحيرة — دمنهور — شارع الامام الشافعي متفرع من شارع الراهبات وشارع الحناوي</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-brand-gold" strokeWidth={1.7} />
                <span>من الساعة ٩ صباحاً حتى ١١ مساءً — طوال الأسبوع</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-3 border-t border-brand-gold/15 pt-6 text-center">
          <p className="text-xs text-brand-ivory/50">
            الدفع عند الاستلام متاح لجميع المحافظات — والدفع الإلكتروني قريباً
          </p>
          <p className="text-sm text-brand-ivory/60">
            جميع الحقوق محفوظة © ٢٠٢٦ بن السرايا
          </p>
        </div>
      </div>
    </footer>
  );
}
