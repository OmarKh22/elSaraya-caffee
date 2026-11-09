"use client";

import { motion } from "framer-motion";
import { navigate } from "@/hooks/useHashRoute";
import { Ornament } from "@/components/common/Ornament";
import { useSiteSettings } from "@/store/site-settings";

/** نداء أخير — خاتمة ملكية */
export function FinalCTA() {
  const settings = useSiteSettings();
  const [ctaTitle, ctaDesc] = [settings.ctaTitle, settings.ctaDescription];
  return (
    <section className="relative overflow-hidden bg-brand-midnight py-24 lg:py-32">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06] pattern-arabesque-dark"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-gold/10 blur-[130px]"
        aria-hidden="true"
      />
      {/* دلة زخرفية خلفية */}
      <svg
        className="pointer-events-none absolute -bottom-10 left-1/2 h-[440px] -translate-x-1/2 text-brand-gold/[0.07]"
        viewBox="0 0 26 26"
        aria-hidden="true"
      >
        <path
          d="M13 1 L16 10 L25 13 L16 16 L13 25 L10 16 L1 13 L10 10 Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.4"
        />
      </svg>

      <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-7 px-4 text-center sm:px-6">
        <motion.h2
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-3xl font-bold leading-snug text-brand-softwhite sm:text-4xl lg:text-5xl lg:leading-snug"
        >
          {ctaTitle.includes("بن السرايا") ? (
            <>
              {ctaTitle.slice(0, ctaTitle.indexOf("بن السرايا"))}
              <span className="text-gold-shimmer">بن السرايا</span>
              {ctaTitle.slice(ctaTitle.indexOf("بن السرايا") + "بن السرايا".length)}
            </>
          ) : (
            ctaTitle
          )}
        </motion.h2>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.7 }}
        >
          <Ornament width={260} />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.28, duration: 0.7 }}
          className="max-w-xl text-sm leading-loose text-brand-ivory/70 sm:text-base"
        >
          {ctaDesc}
        </motion.p>

        <motion.button
          initial={{ opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.36, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate({ page: "products" })}
          className="mt-2 rounded-2xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-12 py-4 text-lg font-extrabold text-brand-midnight shadow-gold transition-shadow hover:shadow-xl focus-visible:outline-2 focus-visible:outline-brand-gold"
        >
          اطلب الآن
        </motion.button>
      </div>
    </section>
  );
}
