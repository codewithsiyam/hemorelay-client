"use client";

import React from "react";
import { LazyMotion } from "framer-motion";

/**
 * Loads Framer Motion's DOM animation features in a separate chunk so the
 * initial public bundle stays small. `strict` enforces that every animated
 * component uses the lightweight `m.*` primitives instead of the full `motion.*`.
 */
const loadFeatures = () => import("framer-motion").then((mod) => mod.domAnimation);

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      {children}
    </LazyMotion>
  );
}
