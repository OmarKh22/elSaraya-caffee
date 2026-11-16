"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

/**
 * شعار بن السرايا الرسمي.
 * يعرض ملف الشعار الرسمي `public/logoSaraya.jpg` كما هو — بدون أي تعديل
 * على الألوان أو النسب. إذا لم يُرفَق الملف بعد، يظهر بديل نصي مؤقت
 * بنفس هوية العلامة حتى إضافة الشعار الأصلي.
 */
export function Logo({
  size = 52,
  withWordmark = true,
  className,
  priority = false,
}: {
  size?: number;
  withWordmark?: boolean;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <span className={cn("inline-flex items-center gap-3 group", className)}>
      <span
        className="relative shrink-0 rounded-xl p-[3px] bg-gradient-to-br from-brand-gold via-brand-darkgold to-brand-gold shadow-gold"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        {failed ? (
          /* بديل نصي مؤقت بروح هوية العلامة — يُستبدل تلقائياً بالشعار الرسمي */
          <span className="flex h-full w-full flex-col items-center justify-center rounded-[10px] bg-brand-midnight leading-none">
            <span
              className="font-display font-bold text-brand-gold"
              style={{ fontSize: size * 0.3 }}
            >
              بن
            </span>
            <span
              className="font-display font-bold text-gold-shimmer"
              style={{ fontSize: size * 0.42, marginTop: size * 0.03 }}
            >
              السرايا
            </span>
          </span>
        ) : (
          /* الشعار الرسمي — كما هو دون تغيير */
          <img
            src="/logoSaraya.jpg"
            alt="شعار بن السرايا"
            width={size}
            height={size}
            loading={priority ? "eager" : "lazy"}
            onError={() => setFailed(true)}
            className="h-full w-full rounded-[10px] object-cover"
          />
        )}
      </span>
      {withWordmark && (
        <span className="flex flex-col leading-tight">
          <span className="font-display text-xl font-bold text-brand-softwhite transition-colors group-hover:text-gold-shimmer sm:text-2xl">
            بن السرايا
          </span>
          <span className="text-[10px] font-medium tracking-[0.22em] text-brand-gold/90 sm:text-[11px]">
            من المزرعة للفنجان
          </span>
        </span>
      )}
    </span>
  );
}
