"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { categories } from "@/data/categories";
import { SectionHeading } from "@/components/common/SectionHeading";
import { SmartImage } from "@/components/common/SmartImage";
import { navigate } from "@/hooks/useHashRoute";

/** أقسام البن — بطاقات تفاعلية بأحجام متدرجة */
export function Categories() {
  return (
    <section id="categories" className="relative bg-brand-midnight py-20 lg:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04] pattern-arabesque-dark"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="عالم البن"
          title="اكتشف عالم البن"
          description="من التركي الكلاسيكي للعربية الأصيلة — لكل ذوق حكاية، ولكل مجلس قهوة من بن السرايا."
        />

        <div className="mt-14 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
          {categories.map((cat, i) => (
            <motion.button
              key={cat.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: (i % 3) * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => navigate({ page: "products", category: cat.id })}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-brand-gold/20 text-start shadow-luxe transition-all duration-500 hover:border-brand-gold/70 focus-visible:outline-2 focus-visible:outline-brand-gold"
              aria-label={`تسوق قسم ${cat.name}`}
            >
              <SmartImage
                src={cat.image}
                alt={cat.name}
                wrapperClassName="absolute inset-0 h-full w-full"
                className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-110"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-brand-midnight/95 via-brand-midnight/35 to-transparent transition-opacity duration-500 group-hover:via-brand-midnight/55"
                aria-hidden="true"
              />
              {/* إطار ذهبي عند التحويم */}
              <div
                className="pointer-events-none absolute inset-3 rounded-xl border border-brand-gold/0 transition-all duration-500 group-hover:border-brand-gold/50"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                <h3 className="font-display text-lg font-bold text-brand-softwhite transition-colors group-hover:text-brand-gold sm:text-2xl">
                  {cat.name}
                </h3>
                <p className="mt-1 line-clamp-2 hidden text-xs leading-relaxed text-brand-ivory/65 sm:block">
                  {cat.tagline}
                </p>
                <span className="mt-3 inline-flex translate-y-1 items-center gap-1.5 text-xs font-bold text-brand-gold opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
                  تسوّق الآن
                  <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
