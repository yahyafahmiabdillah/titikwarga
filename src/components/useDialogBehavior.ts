"use client";

import { useEffect } from "react";

/**
 * Shared behavior for drawers and modals: Escape to close and body scroll lock.
 * Runs only on the client, after the dialog is actually open.
 */
export function useDialogBehavior(open: boolean, onClose: () => void): void {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);
}
