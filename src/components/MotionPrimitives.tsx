"use client";

import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
  type Variants,
} from "framer-motion";
import { Children, type ReactNode } from "react";

const CIVIC_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * First-load entrance: a single authored stagger, always under 0.55s.
 * The parent only orchestrates; each child owns its own short ease-out.
 */
interface FirstLoadStaggerProps {
  children: ReactNode;
  className?: string;
}

export function FirstLoadStagger({
  children,
  className,
}: FirstLoadStaggerProps) {
  const count = Math.max(Children.count(children), 1);
  // Cap the total sequence: last child starts at <= 0.24s, ends at <= 0.54s.
  const staggerChildren = Math.min(0.045, 0.24 / Math.max(count - 1, 1));

  const variants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren } },
  };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  );
}

export function FirstLoadItem({
  children,
  ...props
}: HTMLMotionProps<"div">) {
  const reduceMotion = useReducedMotion() ?? false;

  // SSR and first client render always emit the same initial styles;
  // only the transition duration reacts to the motion preference.
  const variants: Variants = {
    // Starts already visible: no blank SSR/first paint, just a short lift.
    hidden: { opacity: 0.92, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.3, ease: CIVIC_EASE },
    },
  };

  return (
    <motion.div data-motion-item="" variants={variants} initial="hidden" {...props}>
      {children}
    </motion.div>
  );
}

/** Reveals a card once when it enters the viewport (15% visible). */
export function ScrollRevealCard({
  children,
  className,
  ...props
}: HTMLMotionProps<"div">) {
  const reduceMotion = useReducedMotion() ?? false;

  const variants: Variants = {
    hidden: { opacity: 0.92, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.42, ease: CIVIC_EASE },
    },
  };

  return (
    <motion.div
      data-motion-item=""
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
