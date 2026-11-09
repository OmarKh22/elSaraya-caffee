"use client";

import { useState } from "react";
import { Coffee } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * صورة ذكية — هيكل تحميل أنيق + بديل جميل إذا تعذّر تحميل الصورة.
 */
export function SmartImage({
  src,
  alt,
  className,
  wrapperClassName,
  eager = false,
}: {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  eager?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <span
      className={cn(
        "relative block overflow-hidden bg-brand-midnight-deep",
        wrapperClassName
      )}
    >
      {!loaded && !failed && (
        <span className="absolute inset-0 animate-pulse bg-gradient-to-br from-brand-midnight via-brand-royal/40 to-brand-midnight" />
      )}
      {failed ? (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 pattern-arabesque-dark text-brand-gold/60">
          <Coffee className="size-8" strokeWidth={1.2} />
        </span>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            "transition-opacity duration-700",
            loaded ? "opacity-100" : "opacity-0",
            className
          )}
        />
      )}
    </span>
  );
}
