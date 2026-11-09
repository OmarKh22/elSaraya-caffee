"use client";

import { motion } from "framer-motion";
import { Bean, Flame, ShieldCheck, Sparkles } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";

const benefits = [
  {
    icon: Bean,
    title: "أجود أنواع حبوب البن",
    desc: "بنختار حبوبنا من مصادر موثوقة وبنراجع جودتها قبل ما توصل لك — لأن الطعم بيبدأ من الحبّة.",
  },
  {
    icon: Flame,
    title: "تحميص بعناية",
    desc: "كل كمية بتتحمّص على مراحل متأنية تحت عين خبير — لا مستعجل ولا محروق، بالظبط كما ينبغي.",
  },
  {
    icon: Sparkles,
    title: "مذاق أصيل لا يُنسى",
    desc: "خبرة بتوازن بين الأصالة والجودة، عشان كل رشفة تسيب أثر يتذكر بيها مجلسك.",
  },
  {
    icon: ShieldCheck,
    title: "جودة تستحق ثقتك",
    desc: "من التحديد للتغليف والتوصيل — كل خطوة بنعملها بضمير، عشان ثقتك غالية عندنا.",
  },
];

/** لماذا بن السرايا — أربع مميزات */
export function WhyUs() {
  return (
    <section className="relative overflow-hidden bg-brand-royal py-20 lg:py-28">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.05] pattern-arabesque-dark"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-brand-gold/10 blur-[110px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="وعدنا لك"
          title="لماذا بن السرايا؟"
          description="أربع أسباب بتخلي عملاءنا يثقوا فينا فنجان بعد فنجان."
        />

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="group relative flex flex-col gap-4 overflow-hidden rounded-2xl border border-brand-gold/25 bg-brand-midnight/45 p-6 backdrop-blur transition-all duration-500 hover:-translate-y-1.5 hover:border-brand-gold/70 hover:bg-brand-midnight/70"
            >
              <span
                className="pointer-events-none absolute -left-8 -top-8 size-28 rounded-full bg-brand-gold/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                aria-hidden="true"
              />
              <span className="relative grid size-14 place-items-center rounded-2xl border border-brand-gold/45 bg-gradient-to-br from-brand-gold/25 to-transparent text-brand-gold transition-transform duration-500 group-hover:scale-110">
                <b.icon className="size-7" strokeWidth={1.5} />
              </span>
              <h3 className="relative font-display text-lg font-bold text-brand-softwhite">
                {b.title}
              </h3>
              <p className="relative text-sm leading-relaxed text-brand-ivory/70">
                {b.desc}
              </p>
              <span
                className="absolute bottom-0 right-0 h-1 w-0 bg-gradient-to-l from-brand-gold to-transparent transition-all duration-500 group-hover:w-full"
                aria-hidden="true"
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
