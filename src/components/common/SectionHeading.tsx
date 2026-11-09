"use client";

import { motion } from "framer-motion";
import { Ornament } from "./Ornament";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  tone?: "dark" | "light";
  align?: "center" | "start";
  className?: string;
}

/** عنوان قسم تحريري — نجمة ذهبية + خط أميري كبير */
export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "dark",
  align = "center",
  className,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "items-center text-center" : "items-start text-start",
        className
      )}
    >
      {eyebrow && (
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-4 py-1 text-xs font-semibold tracking-widest",
            dark
              ? "border-brand-gold/40 bg-brand-gold/10 text-brand-gold"
              : "border-brand-royal/25 bg-brand-royal/5 text-brand-royal"
          )}
        >
          <span className="inline-block size-1.5 rotate-45 bg-current" />
          {eyebrow}
        </span>
      )}
      <h2
        className={cn(
          "font-display text-3xl font-bold sm:text-4xl lg:text-5xl",
          dark ? "text-brand-softwhite" : "text-brand-midnight"
        )}
      >
        {title}
      </h2>
      <Ornament tone={dark ? "gold" : "royal"} width={align === "center" ? 230 : 170} />
      {description && (
        <p
          className={cn(
            "max-w-2xl text-sm leading-relaxed sm:text-base",
            dark ? "text-brand-ivory/70" : "text-brand-midnight/70"
          )}
        >
          {description}
        </p>
      )}
    </motion.div>
  );
}
