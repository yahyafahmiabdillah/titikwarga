"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Clock3, Wrench, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type { Report, ReportStatus } from "@/types/report";
import { useDialogBehavior } from "./useDialogBehavior";

const STATUS_OPTIONS: Array<{
  value: ReportStatus;
  label: string;
  hint: string;
  activeClass: string;
}> = [
  {
    value: "MENUNGGU",
    label: "Menunggu",
    hint: "Diterima, belum ditindaklanjuti",
    activeClass: "border-ink bg-ink text-chalk",
  },
  {
    value: "DIPROSES",
    label: "Diproses",
    hint: "Tim perbaikan sedang menangani",
    activeClass: "border-amber bg-amber text-chalk",
  },
  {
    value: "SELESAI",
    label: "Selesai",
    hint: "Perbaikan selesai & diverifikasi",
    activeClass: "border-sage bg-sage text-chalk",
  },
];

interface PanelProps {
  report: Report;
  onClose: () => void;
  onSubmit: (status: ReportStatus, adminNote: string) => Promise<void>;
}

/** Mounted fresh per report; no effect-driven state resets. */
function AdminActionPanel({ report, onClose, onSubmit }: PanelProps) {
  const [status, setStatus] = useState<ReportStatus>(report.status);
  const [note, setNote] = useState(report.adminNote ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "MENUNGGU" && note.trim().length < 8) {
      setError("Tulis catatan resmi minimal 8 karakter untuk tindak lanjut ini.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(status, note.trim());
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-title"
      className="pointer-events-auto max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-chalk p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:max-w-lg sm:rounded-2xl sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="admin-title"
            className="font-display text-xl font-bold tracking-[-0.02em] text-ink"
          >
            Tindak Lanjuti Aduan
          </h2>
          <p className="mt-1 font-mono text-xs text-muted">
            {report.ticketCode} · {report.category}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup tindak lanjut"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink active:scale-95"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <p className="mt-4 text-sm font-semibold leading-snug text-ink">
        {report.title}
      </p>
      <p className="mt-1 text-xs text-muted">{report.locationDetail}</p>

      <form onSubmit={handleSubmit} className="mt-5">
        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-ink">
            Status penanganan
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {STATUS_OPTIONS.map((option) => {
              const selected = status === option.value;
              const Icon =
                option.value === "MENUNGGU"
                  ? Clock3
                  : option.value === "DIPROSES"
                    ? Wrench
                    : Check;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setStatus(option.value);
                    setError(null);
                  }}
                  aria-pressed={selected}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-semibold transition-colors active:scale-[0.98] ${
                    selected
                      ? option.activeClass
                      : "border-line bg-paper text-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  <Icon size={16} aria-hidden="true" />
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-muted">
            {STATUS_OPTIONS.find((option) => option.value === status)?.hint}
          </p>
        </fieldset>

        <div className="mt-5">
          <label htmlFor="admin-note" className="block text-xs font-semibold text-ink">
            Catatan resmi pengurus RT
          </label>
          <textarea
            id="admin-note"
            rows={4}
            value={note}
            onChange={(event) => {
              setNote(event.target.value);
              setError(null);
            }}
            placeholder="Contoh: Tim perbaikan dijadwalkan Sabtu, mohon warga menghindari area tersebut."
            aria-invalid={Boolean(error)}
            className={`mt-1.5 w-full resize-none rounded-lg border bg-paper px-3 py-2.5 text-sm leading-relaxed text-ink outline-none transition-colors placeholder:text-muted focus:border-ink ${
              error ? "border-rust-ink" : "border-line"
            }`}
          />
          {error && (
            <p className="mt-1 text-[11px] font-medium text-rust-ink">{error}</p>
          )}
        </div>

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-lg border border-line px-3 py-2.5 text-sm font-semibold text-muted transition-colors hover:border-ink hover:text-ink active:scale-[0.99]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 rounded-lg bg-ink px-3 py-2.5 text-sm font-semibold text-chalk transition-colors hover:bg-amber disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99]"
          >
            {submitting ? "Menyimpan…" : "Simpan Tindak Lanjut"}
          </button>
        </div>
      </form>
    </div>
  );
}

interface AdminActionModalProps {
  open: boolean;
  report: Report | null;
  onClose: () => void;
  onSubmit: (status: ReportStatus, adminNote: string) => Promise<void>;
}

export function AdminActionModal({
  open,
  report,
  onClose,
  onSubmit,
}: AdminActionModalProps) {
  const reduceMotion = useReducedMotion() ?? false;
  useDialogBehavior(open, onClose);

  return (
    <AnimatePresence>
      {open &&
        report && [
          <motion.div
            key="admin-backdrop"
            className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />,
          <motion.div
            key="admin-panel"
            className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <AdminActionPanel
              key={report.id}
              report={report}
              onClose={onClose}
              onSubmit={onSubmit}
            />
          </motion.div>,
        ]}
    </AnimatePresence>
  );
}
