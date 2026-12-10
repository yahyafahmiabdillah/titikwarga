"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

export interface ToastMessage {
  id: number;
  text: string;
}

interface ToastProps {
  toast: ToastMessage | null;
}

/** Quiet, top-anchored confirmation that clears itself after three seconds. */
export function Toast({ toast }: ToastProps) {
  const reduceMotion = useReducedMotion() ?? false;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-[60] flex justify-center px-4 sm:top-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="pointer-events-auto flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-line bg-chalk px-3 py-2 text-xs font-semibold leading-snug text-ink shadow-[0_12px_30px_-18px_rgba(24,25,28,0.55)] sm:max-w-md sm:px-4"
          >
            <span
              className="grid size-5 shrink-0 place-items-center rounded-full bg-sage-wash text-sage"
              aria-hidden="true"
            >
              <Check size={12} strokeWidth={2.8} />
            </span>
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
