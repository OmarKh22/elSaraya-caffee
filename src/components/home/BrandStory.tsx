"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { SectionHeading } from "@/components/common/SectionHeading";
import { SmartImage } from "@/components/common/SmartImage";
import { CornerOrnament } from "@/components/common/Ornament";

/** حكاية العلامة — قسم تحريري بصري */
export function BrandStory() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const yMain = useTransform(scrollYProgress, [0, 1], [46, -46]);
  const yOverlap = useTransform(scrollYProgress, [0, 1], [-32, 32]);

  return (
    <section
      id="story"
      ref={ref}
      className="relative overflow-hidden bg-brand-softwhite py-20 lg:py-32"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03] pattern-arabesque-light"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="من قلب بيتنا"
          title="حكاية بن السرايا"
          tone="light"
        />

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* التركيبة البصرية */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <motion.div
              style={{ y: yMain }}
              className="gold-frame relative aspect-[4/5] overflow-hidden rounded-2xl shadow-luxe"
            >
              <SmartImage
                src="/images/story/roastery.jpg"
                alt="تحميص بن السرايا بعناية"
                wrapperClassName="h-full w-full"
                className="h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-midnight/35 to-transparent"
                aria-hidden="true"
              />
              <span className="absolute bottom-4 right-4 rounded-lg bg-brand-midnight/80 px-3 py-1.5 text-xs font-semibold text-brand-gold backdrop-blur">
                تحميص بعناية — على مراحل
              </span>
            </motion.div>

            <motion.div
              style={{ y: yOverlap }}
              className="absolute -bottom-10 -left-2 w-40 overflow-hidden rounded-2xl border-4 border-brand-softwhite shadow-luxe sm:-left-8 sm:w-56"
            >
              <div className="relative aspect-square">
                <SmartImage
                  src="/images/story/hands.jpg"
                  alt="ضيافة القهوة المصرية"
                  wrapperClassName="h-full w-full"
                  className="h-full w-full object-cover"
                />
              </div>
            </motion.div>

            <CornerOrnament className="absolute -right-3 -top-3 text-brand-gold" />
          </div>

          {/* النص التحريري */}
          <div className="flex flex-col gap-6">
            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7 }}
              className="text-base leading-loose text-brand-midnight/80 sm:text-lg"
            >
              القهوة عندنا مش مجرد مشروب — القهوة حكاية. حكاية بدأت من بيت
              مصري عارف قيمة الفنجان؛ أول ما يتِحط قدام الضيف، الكلام ياخد
              طعم تاني، والمجلس يتصلّح على أصوله.
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.12 }}
              className="text-base leading-loose text-brand-midnight/80 sm:text-lg"
            >
              في <strong className="font-bold text-brand-royal">بن السرايا</strong>{" "}
              بنختار الحبوب باهتمام أم بتختار غلّها، وبنحمّصها بصبر وخبرة،
              وبنغلّفها بحب — عشان توصلك وهي في أحسن حالها. مش بنبيع بن وبس؛
              إحنا بنقدّم ضيافة.
            </motion.p>

            <motion.blockquote
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative rounded-2xl border-r-4 border-brand-gold bg-brand-ivory p-6 shadow-[0_10px_30px_-14px_rgb(23_31_80/0.3)]"
            >
              <span
                className="absolute -top-5 right-6 font-display text-7xl leading-none text-brand-gold/45"
                aria-hidden="true"
              >
                ”
              </span>
              <p className="font-display text-xl font-bold leading-relaxed text-brand-midnight sm:text-2xl">
                الفنجان الأول للضيف، والتاني للكلام، والباقي كله للحكاية.
              </p>
              <footer className="mt-3 text-sm font-semibold text-brand-darkgold">
                — من أصول الضيافة المصرية
              </footer>
            </motion.blockquote>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.28 }}
              className="grid grid-cols-3 gap-3 text-center"
            >
              {[
                { title: "اختيار", desc: "حبوب مختارة بعناية" },
                { title: "تحميص", desc: "على مراحل متأنية" },
                { title: "تغليف", desc: "يحفظ الطزاجة" },
              ].map((step) => (
                <div
                  key={step.title}
                  className="rounded-xl border border-brand-royal/12 bg-brand-softwhite p-4 shadow-sm"
                >
                  <p className="font-display text-lg font-bold text-brand-royal">
                    {step.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-brand-midnight/60">
                    {step.desc}
                  </p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
