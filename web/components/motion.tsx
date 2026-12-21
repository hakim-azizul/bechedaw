"use client";

import { animate, motion, MotionConfig, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { formatPrice } from "@/lib/format";

// Small Motion helpers (docs/design/motion-and-interaction.md). Each animation runs once, takes at most
// 400 ms and changes only transform and opacity, so nothing around it moves.

const enter = { duration: 0.3, ease: "easeOut" } as const;

// With "reduce motion" switched on in the visitor's system settings, Motion skips every movement and
// keeps only the fades.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

// Fades a page section in when it scrolls into view.
export function FadeIn({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <motion.section
      id={id}
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={enter}
    >
      {children}
    </motion.section>
  );
}

type From = { opacity?: number; y?: number; scale?: number; scaleX?: number; scaleY?: number; rotate?: number };

// Starts at `from` and moves to its normal look the first time it scrolls into view, for example a
// chart bar that grows from zero.
export function Appear({
  from,
  delay = 0,
  className,
  style,
  children,
}: {
  from: From;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={from}
      whileInView={{ opacity: 1, y: 0, scale: 1, scaleX: 1, scaleY: 1, rotate: 0 }}
      viewport={{ once: true }}
      transition={{ ...enter, delay }}
    >
      {children}
    </motion.div>
  );
}

// One card of a grid. Cards slide in a little after each other, four at most, as they scroll into view.
// "grid" lets the card fill the whole height of its row.
export function StaggerItem({ index, children }: { index: number; children: ReactNode }) {
  return (
    <Appear from={{ opacity: 0, y: 12 }} delay={(index % 4) * 0.05} className="grid">
      {children}
    </Appear>
  );
}

// Counts up from 0 the first time it is seen. Screen readers get the real number at once.
export function CountUp({ value, isPrice }: { value: number; isPrice?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const shouldReduceMotion = useReducedMotion();
  const count = useMotionValue(0);
  const format = (number: number) => (isPrice ? formatPrice(number) : number.toLocaleString("en-US"));
  // Whole numbers on the way, and the exact value at the end (a price can have cents).
  const text = useTransform(count, (latest) => format(latest === value ? value : Math.round(latest)));

  useEffect(() => {
    if (!isInView) return;
    const controls = animate(count, value, { duration: shouldReduceMotion ? 0 : 0.4, ease: "easeOut" });
    return () => controls.stop();
  }, [isInView, value, shouldReduceMotion, count]);

  return (
    <>
      <motion.span ref={ref} aria-hidden className="tabular-nums">
        {text}
      </motion.span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}
