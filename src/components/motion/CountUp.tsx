"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CountUpProps {
  value: number;
  /** Animation length in ms. */
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  /** Use the locale-aware thousands separator (default true). */
  locale?: boolean;
}

function formatValue(value: number, locale: boolean, prefix: string, suffix: string) {
  const rounded = Math.max(0, Math.round(value));
  return `${prefix}${locale ? rounded.toLocaleString() : String(rounded)}${suffix}`;
}

/**
 * Animated counter: counts from 0 to the real value the first time it scrolls
 * into view (rAF, ease-out). Server-rendered text already holds the final value
 * so users without JS or with reduced motion see the accurate figure instantly.
 */
export function CountUp({
  value,
  duration = 1200,
  className,
  prefix = "",
  suffix = "",
  locale = true,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px 0px" });
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(value);
  const startedRef = useRef(false);

  // Keep the final figure in sync when fresh API data arrives after first paint.
  useEffect(() => {
    if (!startedRef.current) setDisplay(value);
  }, [value]);

  useEffect(() => {
    if (!inView || reduceMotion) return;
    if (value <= 0) {
      startedRef.current = true;
      const reset = window.setTimeout(() => setDisplay(0), 0);
      return () => window.clearTimeout(reset);
    }
    startedRef.current = true;
    let frame = 0;
    const start = performance.now();
    const from = 0;
    const delta = value - from;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + delta * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion, value, duration]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {formatValue(display, locale, prefix, suffix)}
    </span>
  );
}
