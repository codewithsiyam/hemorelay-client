"use client";

import React from "react";
import { m, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Stagger delay in seconds. */
  delay?: number;
  /** Initial vertical offset in px. */
  y?: number;
  /** Render as a different element (defaults to div). */
  as?: "div" | "section" | "li" | "article" | "span";
}

/**
 * Scroll reveal: a single subtle fade/slide-up the first time an element enters
 * the viewport. Transform + opacity only, plays once, and is skipped entirely
 * for visitors who prefer reduced motion.
 */
export function Reveal({ children, className, delay = 0, y = 16, as = "div" }: RevealProps) {
  const reduceMotion = useReducedMotion();
  const MotionTag = m[as];

  if (reduceMotion) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={cn(className)}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px 0px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  );
}
