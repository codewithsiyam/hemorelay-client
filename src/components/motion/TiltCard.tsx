"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum rotation in degrees. */
  maxTilt?: number;
  /** Lift in px while hovering. */
  lift?: number;
}

/**
 * 3D tilt card: subtle pointer-following rotation + glow border, written
 * directly to CSS custom properties on rAF (no React re-renders). Only active
 * for fine pointers (mouse/trackpad); touch devices and reduced-motion users
 * get a normal static card.
 */
export function TiltCard({ children, className, maxTilt = 6, lift = 6 }: TiltCardProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const node = ref.current;
    if (!node || reduceMotion) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    const handleMove = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        node.style.setProperty("--tilt-x", `${((0.5 - y) * maxTilt).toFixed(2)}deg`);
        node.style.setProperty("--tilt-y", `${((x - 0.5) * maxTilt).toFixed(2)}deg`);
        node.style.setProperty("--tilt-glow-x", `${(x * 100).toFixed(1)}%`);
        node.style.setProperty("--tilt-glow-y", `${(y * 100).toFixed(1)}%`);
        node.style.setProperty("--tilt-lift", `${-lift}px`);
        node.style.setProperty("--tilt-glow", "1");
      });
    };
    const handleLeave = () => {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        node.style.setProperty("--tilt-x", "0deg");
        node.style.setProperty("--tilt-y", "0deg");
        node.style.setProperty("--tilt-lift", "0px");
        node.style.setProperty("--tilt-glow", "0");
      });
    };

    node.addEventListener("pointermove", handleMove);
    node.addEventListener("pointerleave", handleLeave);
    return () => {
      cancelAnimationFrame(frameRef.current);
      node.removeEventListener("pointermove", handleMove);
      node.removeEventListener("pointerleave", handleLeave);
    };
  }, [reduceMotion, maxTilt, lift]);

  return (
    <div ref={ref} className={cn("tilt-card", className)}>
      {children}
    </div>
  );
}
