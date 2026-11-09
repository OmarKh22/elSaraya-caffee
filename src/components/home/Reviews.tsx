"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { demoReviews } from "@/data/reviews";
import { SectionHeading } from "@/components/common/SectionHeading";
import { cn } from "@/lib/utils";
import { useSiteSettings } from "@/store/site-settings";

/** آراء العملاء — سلايدر أنيق (آراء عرض توضيحية) */
export function Reviews() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const settings = useSiteSettings();
  const reviews = settings.testimonials.length ? settings.testimonials : demoReviews;

  const next = useCallback(
    () => setIndex((i) => (i + 1) % reviews.length),
    [reviews.length]
  );
  const prev = useCallback(
    () => setIndex((i) => (i - 1 + reviews.length) % reviews.length),
    [reviews.length]
  );

  useEffect(() => {
    if (paused) return;
    const id = setInterval(next, 6000);
    return () => clearInterval(id);
  }, [next, paused]);

  const review = reviews[Math.min(index, reviews.length - 1)];

  return (
    <section
      className="relative overflow-hidden bg-brand-ivory py-20 lg:py-28"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03] pattern-arabesque-light"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="كلام من القلب"
          title="آراء عملائنا"
          description={settings.testimonialsNote}
          tone="light"
        />

        <div className="relative mt-14" aria-live="polite">
          <div className="relative overflow-hidden rounded-3xl border border-brand-royal/12 bg-brand-softwhite p-8 shadow-luxe sm:p-12">
            <Quote
              className="absolute left-6 top-6 size-16 text-brand-gold/20"
              strokeWidth={1}
              aria-hidden="true"
            />
            <AnimatePresence mode="wait">
              <motion.figure
                key={review.id}
                initial={{ opacity: 0, x: 44 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -44 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex min-h-[240px] flex-col items-center gap-5 text-center sm:min-h-[210px]"
              >
                <div className="flex gap-1" aria-label={`تقييم ${review.rating} من 5`}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "size-5",
                        i < review.rating
                          ? "fill-brand-gold text-brand-gold"
                          : "text-brand-royal/20"
                      )}
                    />
                  ))}
                </div>
                <blockquote className="max-w-2xl font-display text-lg font-bold leading-relaxed text-brand-midnight sm:text-2xl sm:leading-relaxed">
                  «{review.text}»
                </blockquote>
                <figcaption className="mt-auto flex flex-col items-center gap-1.5">
                  <span className="text-sm font-extrabold text-brand-royal">
                    {review.name}
                  </span>
                  <span className="text-xs text-brand-midnight/55">
                    {review.city} · اشترى {review.product}
                  </span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          {/* أدوات التحكم */}
          <div className="mt-7 flex items-center justify-center gap-5">
            <button
              onClick={prev}
              aria-label="الرأي السابق"
              className="grid size-11 place-items-center rounded-full border border-brand-royal/25 bg-brand-softwhite text-brand-royal transition-all hover:border-brand-gold hover:bg-brand-gold/10 hover:text-brand-darkgold focus-visible:outline-2 focus-visible:outline-brand-gold"
            >
              <ChevronRight className="size-5" />
            </button>
            <div className="flex items-center gap-2.5">
              {reviews.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => setIndex(i)}
                  aria-label={`الرأي رقم ${(i + 1).toLocaleString("ar-EG")}`}
                  aria-current={i === index}
                  className={cn(
                    "h-2.5 rounded-full transition-all duration-400",
                    i === index
                      ? "w-8 bg-gradient-to-l from-brand-gold to-brand-darkgold"
                      : "w-2.5 bg-brand-royal/25 hover:bg-brand-royal/45"
                  )}
                />
              ))}
            </div>
            <button
              onClick={next}
              aria-label="الرأي التالي"
              className="grid size-11 place-items-center rounded-full border border-brand-royal/25 bg-brand-softwhite text-brand-royal transition-all hover:border-brand-gold hover:bg-brand-gold/10 hover:text-brand-darkgold focus-visible:outline-2 focus-visible:outline-brand-gold"
            >
              <ChevronLeft className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
