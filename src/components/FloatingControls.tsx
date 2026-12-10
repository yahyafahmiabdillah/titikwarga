"use client";

import { ArrowUp, Download, Plus } from "lucide-react";
import { useEffect, useState } from "react";

interface FloatingControlsProps {
  isAdmin: boolean;
  onAddReport: () => void;
  onExportCsv: () => void;
}

export function FloatingControls({
  isAdmin,
  onAddReport,
  onExportCsv,
}: FloatingControlsProps) {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 320);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="pointer-events-auto flex w-full max-w-2xl items-end justify-end gap-2">
        {isAdmin && (
          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-chalk px-3 py-2.5 text-xs font-semibold text-ink shadow-[0_6px_18px_-12px_rgba(24,25,28,0.45)] transition-all hover:border-ink duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
          >
            <Download size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Export Rekap CSV</span>
            <span className="sm:hidden">CSV</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Kembali ke atas"
          className={`grid size-11 place-items-center rounded-full border border-line bg-chalk text-ink shadow-[0_6px_18px_-12px_rgba(24,25,28,0.45)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-ink active:scale-95 ${
            showScrollTop
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-2 opacity-0"
          }`}
        >
          <ArrowUp size={16} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onAddReport}
          className="inline-flex items-center gap-2 rounded-full bg-rust px-4 py-3 text-sm font-bold text-chalk shadow-[0_10px_24px_-12px_rgba(217,78,40,0.85)] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-rust-ink active:scale-[0.98]"
        >
          <Plus size={17} strokeWidth={2.6} aria-hidden="true" />
          Lapor Masalah
        </button>
      </div>
    </div>
  );
}
