"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  CreateReportInput,
  Report,
  ReportCategory,
  ReportUrgency,
} from "@/types/report";
import { useDialogBehavior } from "./useDialogBehavior";

const CATEGORIES: ReportCategory[] = [
  "Jalan & Paving",
  "Lampu PJU",
  "Saluran Air",
  "Kebersihan",
  "Keamanan",
];

const URGENCIES: ReportUrgency[] = ["Normal", "Mendesak", "Darurat"];

const EMPTY_FORM: CreateReportInput = {
  title: "",
  category: "Jalan & Paving",
  locationDetail: "",
  urgency: "Normal",
  description: "",
};

type FormErrors = Partial<Record<keyof CreateReportInput, string>>;

interface PanelProps {
  mode: "create" | "edit";
  report: Report | null;
  onClose: () => void;
  onSubmit: (input: CreateReportInput) => Promise<void>;
}

function validate(form: CreateReportInput): FormErrors {
  const errors: FormErrors = {};
  if (form.title.trim().length < 8) {
    errors.title = "Judul minimal 8 karakter agar mudah dikenali.";
  }
  if (form.locationDetail.trim().length < 5) {
    errors.locationDetail = "Sertakan gang, nomor rumah, atau titik lokasi.";
  }
  if (form.description.trim().length < 12) {
    errors.description = "Cerita singkatnya minimal 12 karakter.";
  }
  if (!CATEGORIES.includes(form.category)) {
    errors.category = "Pilih kategori fasilitas.";
  }
  if (!URGENCIES.includes(form.urgency)) {
    errors.urgency = "Pilih tingkat urgensi.";
  }
  return errors;
}

/** Mounted fresh on every open; state is seeded from props, never from an effect. */
function ReportFormPanel({ mode, report, onClose, onSubmit }: PanelProps) {
  const [form, setForm] = useState<CreateReportInput>(() =>
    report
      ? {
          title: report.title,
          category: report.category,
          locationDetail: report.locationDetail,
          urgency: report.urgency,
          description: report.description,
        }
      : EMPTY_FORM,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const setField = <K extends keyof CreateReportInput>(
    key: K,
    value: CreateReportInput[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        title: form.title.trim(),
        locationDetail: form.locationDetail.trim(),
        description: form.description.trim(),
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const fieldClass =
    "w-full rounded-lg border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-ink";
  const errorClass = "mt-1 text-[11px] font-medium text-rust-ink";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-title"
      className="pointer-events-auto max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl bg-chalk p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:max-w-lg sm:rounded-2xl sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2
            id="form-title"
            className="font-display text-xl font-bold tracking-[-0.02em] text-ink"
          >
            {mode === "create" ? "Lapor Masalah Kampung" : "Ubah Laporan"}
          </h2>
          <p className="mt-1 text-xs text-muted">
            {mode === "create"
              ? "Ceritakan kondisi yang perlu diperbaiki pengurus RT."
              : "Perbarui detail laporan Anda sebelum diproses."}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup formulir"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-ink transition-colors hover:border-ink active:scale-95"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="report-title" className="block text-xs font-semibold text-ink">
            Judul laporan
          </label>
          <input
            id="report-title"
            autoFocus
            value={form.title}
            onChange={(event) => setField("title", event.target.value)}
            placeholder="Contoh: Lampu PJU gang mati"
            aria-invalid={Boolean(errors.title)}
            className={`${fieldClass} mt-1.5 ${errors.title ? "border-rust-ink" : ""}`}
          />
          {errors.title && <p className={errorClass}>{errors.title}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="report-category" className="block text-xs font-semibold text-ink">
              Kategori
            </label>
            <div className="relative mt-1.5">
              <select
                id="report-category"
                value={form.category}
                onChange={(event) =>
                  setField("category", event.target.value as ReportCategory)
                }
                className={`${fieldClass} appearance-none pr-8`}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
            </div>
            {errors.category && <p className={errorClass}>{errors.category}</p>}
          </div>

          <div>
            <label htmlFor="report-urgency" className="block text-xs font-semibold text-ink">
              Urgensi
            </label>
            <div className="relative mt-1.5">
              <select
                id="report-urgency"
                value={form.urgency}
                onChange={(event) =>
                  setField("urgency", event.target.value as ReportUrgency)
                }
                className={`${fieldClass} appearance-none pr-8`}
              >
                {URGENCIES.map((urgency) => (
                  <option key={urgency} value={urgency}>
                    {urgency}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
            </div>
            {errors.urgency && <p className={errorClass}>{errors.urgency}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="report-location" className="block text-xs font-semibold text-ink">
            Lokasi detail
          </label>
          <input
            id="report-location"
            value={form.locationDetail}
            onChange={(event) => setField("locationDetail", event.target.value)}
            placeholder="Gang Melati depan No. 12"
            aria-invalid={Boolean(errors.locationDetail)}
            className={`${fieldClass} mt-1.5 ${errors.locationDetail ? "border-rust-ink" : ""}`}
          />
          {errors.locationDetail && (
            <p className={errorClass}>{errors.locationDetail}</p>
          )}
        </div>

        <div>
          <label htmlFor="report-description" className="block text-xs font-semibold text-ink">
            Cerita singkat
          </label>
          <textarea
            id="report-description"
            rows={4}
            value={form.description}
            onChange={(event) => setField("description", event.target.value)}
            placeholder="Apa yang terjadi, sejak kapan, dan dampaknya bagi warga?"
            aria-invalid={Boolean(errors.description)}
            className={`${fieldClass} mt-1.5 resize-none ${errors.description ? "border-rust-ink" : ""}`}
          />
          {errors.description && (
            <p className={errorClass}>{errors.description}</p>
          )}
        </div>

        <div className="flex gap-2 pt-1">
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
            className="flex-1 rounded-lg bg-rust px-3 py-2.5 text-sm font-semibold text-chalk transition-colors hover:bg-rust-ink disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99]"
          >
            {submitting
              ? "Menyimpan…"
              : mode === "create"
                ? "Kirim Laporan"
                : "Simpan Perubahan"}
          </button>
        </div>
      </form>
    </div>
  );
}

interface ReportFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  report: Report | null;
  onClose: () => void;
  onSubmit: (input: CreateReportInput) => Promise<void>;
}

export function ReportFormModal({
  open,
  mode,
  report,
  onClose,
  onSubmit,
}: ReportFormModalProps) {
  const reduceMotion = useReducedMotion() ?? false;
  useDialogBehavior(open, onClose);

  return (
    <AnimatePresence>
      {open && [
        <motion.div
          key="form-backdrop"
          className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-xs"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2 }}
          onClick={onClose}
          aria-hidden="true"
        />,
        <motion.div
          key="form-panel"
          className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{
            duration: reduceMotion ? 0 : 0.3,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <ReportFormPanel
            key={report?.id ?? `create-${mode}`}
            mode={mode}
            report={report}
            onClose={onClose}
            onSubmit={onSubmit}
          />
        </motion.div>,
      ]}
    </AnimatePresence>
  );
}
