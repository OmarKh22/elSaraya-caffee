"use client";

import { cn } from "@/lib/utils";

/** فاصل زخرفي مستوحى من النجمة الثمانية — ذهبي على خلفيات داكنة أو فاتحة */
export function Ornament({
  className,
  tone = "gold",
  width = 220,
}: {
  className?: string;
  tone?: "gold" | "royal";
  width?: number;
}) {
  const color = tone === "gold" ? "#C5A04A" : "#29377F";
  return (
    <div
      className={cn("flex items-center justify-center gap-2 select-none", className)}
      aria-hidden="true"
      style={{ width }}
    >
      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(to left, transparent, ${color}88 60%, ${color})`,
        }}
      />
      <svg width="26" height="26" viewBox="0 0 26 26" className="shrink-0">
        <path
          d="M13 1 L16 10 L25 13 L16 16 L13 25 L10 16 L1 13 L10 10 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.3"
        />
        <circle cx="13" cy="13" r="2.2" fill={color} />
      </svg>
      <span
        className="h-px flex-1"
        style={{
          background: `linear-gradient(to right, transparent, ${color}88 60%, ${color})`,
        }}
      />
    </div>
  );
}

/** زخرفة زاوية إسلامية للإطارات الفاخرة */
export function CornerOrnament({ className }: { className?: string }) {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" className={className} aria-hidden="true">
      <path
        d="M33 1 H9 A8 8 0 0 0 1 9 V33"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M17.5 8 L19.5 14.5 L26 16.5 L19.5 18.5 L17.5 25 L15.5 18.5 L9 16.5 L15.5 14.5 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.8"
      />
    </svg>
  );
}
