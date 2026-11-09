"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Sparkles } from "lucide-react";
import { webglSupported } from "@/lib/webgl";
import { navigate } from "@/hooks/useHashRoute";
import { Ornament } from "@/components/common/Ornament";
import { useSiteSettings } from "@/store/site-settings";

/** الهيكل الظاهر أثناء تجهيز المشهد ثلاثي الأبعاد */
function SceneSkeleton() {
  return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div className="flex flex-col items-center gap-6 opacity-70">
        <div className="relative">
          <div className="absolute inset-0 -m-8 animate-pulse-soft rounded-full bg-brand-gold/15 blur-3xl" />
          <svg
            width="120"
            height="120"
            viewBox="0 0 26 26"
            className="animate-spin-slower text-brand-gold/80"
          >
            <path
              d="M13 1 L16 10 L25 13 L16 16 L13 25 L10 16 L1 13 L10 10 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.55"
            />
            <path
              d="M13 4.5 L15 11 L21.5 13 L15 15 L13 21.5 L11 15 L4.5 13 L11 11 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.35"
              opacity="0.7"
            />
          </svg>
        </div>
        <div className="flex gap-2">
          <span className="steam-wisp" style={{ animationDelay: "0s" }} />
          <span className="steam-wisp" style={{ animationDelay: "0.9s" }} />
          <span className="steam-wisp" style={{ animationDelay: "1.7s" }} />
        </div>
      </div>
    </div>
  );
}

/** بديل أنيق للأجهزة التي لا تدعم WebGL */
function SceneFallback() {
  return (
    <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
      <div className="relative flex flex-col items-center">
        <div className="absolute inset-0 -m-16 rounded-full bg-brand-gold/10 blur-3xl" />
        {/* نجمة ثمانية كبيرة بروح الدلة */}
        <svg width="260" height="260" viewBox="0 0 26 26" className="text-brand-gold">
          <path
            d="M13 1 L16 10 L25 13 L16 16 L13 25 L10 16 L1 13 L10 10 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.4"
          />
          <path
            d="M13 4.5 L15 11 L21.5 13 L15 15 L13 21.5 L11 15 L4.5 13 L11 11 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.28"
            opacity="0.75"
          />
          <circle cx="13" cy="13" r="1.1" fill="currentColor" />
        </svg>
        <div className="mt-2 flex gap-3">
          <span className="steam-wisp h-16" style={{ animationDelay: "0s" }} />
          <span className="steam-wisp h-20" style={{ animationDelay: "1s" }} />
          <span className="steam-wisp h-16" style={{ animationDelay: "2s" }} />
        </div>
      </div>
    </div>
  );
}

/** فاصل أخطاء WebGL حتى لا تتعطل الصفحة */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* يتم عرض البديل بدلاً من المشهد */
  }
  render() {
    return this.state.failed ? <SceneFallback /> : this.props.children;
  }
}

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => <SceneSkeleton />,
});

const fadeUp = {
  hidden: { opacity: 0, y: 34 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.15 * i, duration: 0.85, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

export function Hero() {
  const [mounted, setMounted] = useState(false);
  const [glOk, setGlOk] = useState(true);
  const settings = useSiteSettings();

  useEffect(() => {
    // فحص WebGL داخل إطار رسم — دون تحديث حالة متزامن داخل الـ effect
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setGlOk(webglSupported());
        setMounted(true);
      })
    );
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-brand-midnight">
      {/* خلفية متدرجة ملكية */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#101538_78%)]"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 opacity-[0.06] pattern-arabesque-dark"
        aria-hidden="true"
      />

      {/* المشهد ثلاثي الأبعاد — على اليسار في الشاشات الكبيرة، وفي الأعلى على الموبايل */}
      <div
        className="absolute inset-x-0 top-0 h-[58svh] lg:inset-y-0 lg:left-0 lg:right-auto lg:h-auto lg:w-[62%]"
        aria-hidden="true"
      >
        {mounted &&
          (glOk ? (
            <SceneBoundary>
              <HeroScene />
            </SceneBoundary>
          ) : (
            <SceneFallback />
          ))}
        {!mounted && <SceneSkeleton />}
        {/* تلاشٍ سلس أسفل المشهد على الموبايل */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-brand-midnight to-transparent lg:hidden" />
      </div>

      {/* توهج ذهبي جانبي */}
      <div
        className="pointer-events-none absolute -left-24 top-1/3 size-[420px] rounded-full bg-brand-royal/40 blur-[130px]"
        aria-hidden="true"
      />

      {/* المحتوى */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-24 pt-[60svh] sm:px-6 lg:px-8 lg:pb-28 lg:pt-32">
        <div className="max-w-xl">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-brand-gold"
          >
            <Sparkles className="size-3.5" strokeWidth={1.8} />
            {settings.heroBadge}
          </motion.p>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="font-display text-[13vw] font-bold leading-[1.08] sm:text-6xl lg:text-7xl"
          >
            <span className="text-gold-shimmer">{settings.heroTitle}</span>
          </motion.h1>

          <motion.h2
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="mt-3 font-display text-xl font-bold text-brand-ivory sm:text-2xl lg:text-3xl"
          >
            {settings.heroHeadline}
          </motion.h2>

          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3}>
            <Ornament className="my-6 !justify-start" width={200} />
          </motion.div>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={4}
            className="max-w-lg text-sm leading-loose text-brand-ivory/75 sm:text-base"
          >
            {settings.heroDescription}
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={5}
            className="mt-9 flex flex-wrap items-center gap-3.5"
          >
            <button
              onClick={() => navigate({ page: "products" })}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-l from-brand-gold to-brand-darkgold px-7 py-3.5 text-sm font-bold text-brand-midnight shadow-gold transition-all hover:shadow-xl hover:brightness-110 focus-visible:outline-2 focus-visible:outline-brand-gold sm:text-base"
            >
              اكتشف منتجاتنا
            </button>
            <button
              onClick={() => navigate({ page: "products" })}
              className="rounded-xl border border-brand-gold/50 bg-brand-midnight/40 px-7 py-3.5 text-sm font-bold text-brand-ivory backdrop-blur transition-all hover:border-brand-gold hover:bg-brand-gold/10 hover:text-brand-gold focus-visible:outline-2 focus-visible:outline-brand-gold sm:text-base"
            >
              اطلب قهوتك الآن
            </button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={6}
            className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-xs text-brand-ivory/60 sm:text-sm"
          >
            {["تحميص طازج بعناية", "توصيل لكل محافظات مصر", "الدفع عند الاستلام"].map(
              (chip) => (
                <span key={chip} className="inline-flex items-center gap-2">
                  <span className="inline-block size-1.5 rotate-45 bg-brand-gold" />
                  {chip}
                </span>
              )
            )}
          </motion.div>
        </div>
      </div>

      {/* مؤشر التمرير */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        onClick={() =>
          document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })
        }
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-brand-gold/80 transition-colors hover:text-brand-gold"
        aria-label="انتقل للأسفل"
      >
        <span className="text-[11px] font-medium tracking-widest">اسحب للأسفل</span>
        <span className="relative grid h-9 w-6 place-items-start overflow-hidden rounded-full border border-brand-gold/50 pt-1.5">
          <ChevronDown className="size-3.5 animate-scroll-hint" />
        </span>
      </motion.button>
    </section>
  );
}
