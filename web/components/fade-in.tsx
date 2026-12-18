"use client";

import { MotionConfig, motion } from "motion/react";
import type { ReactNode } from "react";

// Fades a page section in when it scrolls into view. With "reduce motion" switched on in the
// visitor's system settings, it fades without moving.
export function FadeIn({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.section
        id={id}
        className={className}
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {children}
      </motion.section>
    </MotionConfig>
  );
}
