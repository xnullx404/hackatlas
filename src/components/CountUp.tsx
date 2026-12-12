"use client";

import { useEffect, useRef, useState } from "react";
import { formatStars } from "@/lib/types";

/**
 * Animated counter: counts from 0 to `value` when scrolled into view.
 * `format="stars"` renders compact star counts (e.g. 586k).
 */
export default function CountUp({
  value,
  format,
  duration = 1400,
  className = "",
}: {
  value: number;
  format?: "plain" | "stars";
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) {
      setDisplay(value);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || started.current) return;
        started.current = true;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          setDisplay(Math.round(value * eased));
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {format === "stars" ? formatStars(display) : display.toLocaleString()}
    </span>
  );
}
