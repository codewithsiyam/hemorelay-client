"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { m, useReducedMotion } from "framer-motion";

/**
 * Light route-change transition: a short opacity fade (opacity only keeps
 * sticky headers and fixed widgets stable and avoids layout work). Skipped
 * for users who prefer reduced motion.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  if (reduceMotion) return <>{children}</>;

  return (
    <m.div
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {children}
    </m.div>
  );
}
