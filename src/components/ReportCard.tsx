"use client";

import {
  ArrowUpRight,
  MapPin,
  Pencil,
  ThumbsUp,
  Trash2,
  Wrench,
} from "lucide-react";
import type {
  Report,
  ReportStatus,
  ReportUrgency,
  UserProfile,
} from "@/types/report";
import { ScrollRevealCard } from "./MotionPrimitives";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

/** Deterministic date formatting: safe on both server and client. */
function formatDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${day} ${MONTHS[Number(month) - 1] ?? ""} ${year}`;
}

const STATUS_STYLE: Record<ReportStatus, string> = {
  MENUNGGU: "bg-ink text-chalk",
  DIPROSES: "bg-amber-wash text-amber",
  SELESAI: "bg-sage-wash text-sage",
};

const STATUS_LABEL: Record<ReportStatus, string> = {
  MENUNGGU: "Menunggu",
  DIPROSES: "Diproses",
  SELESAI: "Selesai",
};

const URGENCY_STYLE: Record<ReportUrgency, string> = {
  Normal: "border border-line bg-paper text-muted",
  Mendesak: "bg-amber-wash text-amber",
  Darurat: "bg-[#FCEAE4] text-rust-ink",
};

interface ReportCardProps {
  report: Report;
  user: UserProfile;
  onUpvote: (reportId: string) => void;
  onEdit: (report: Report) => void;
  onDelete: (reportId: string) => void;
  onAdminAction: (report: Report) => void;
}

export function ReportCard({
  report,
  user,
  onUpvote,
  onEdit,
  onDelete,
  onAdminAction,
}: ReportCardProps) {
  const hasVoted = report.upvotedBy.includes(user.id);
  const isAdmin = user.role === "ADMIN";
  const canEdit =
    !isAdmin &&
    report.authorId === user.id &&
    report.status === "MENUNGGU";

  return (
    <ScrollRevealCard>
      <article className="report-card p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold tracking-tight text-muted">
              {report.ticketCode}
            </span>
            <span className="rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] font-semibold text-muted">
              {report.category}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${URGENCY_STYLE[report.urgency]}`}
            >
              <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
              {report.urgency}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[report.status]}`}
            >
              {STATUS_LABEL[report.status]}
            </span>
            <ArrowUpRight
              size={15}
              className="report-card__arrow text-muted"
              aria-hidden="true"
            />
          </div>
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-tight tracking-[-0.02em] text-ink">
          {report.title}
        </h3>

        <p className="mt-1.5 flex items-start gap-1.5 text-xs text-muted">
          <MapPin size={13} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{report.locationDetail}</span>
        </p>

        <p className="mt-3 text-sm leading-relaxed text-ink/85">
          {report.description}
        </p>

        {report.adminNote && (
          <div
            className={`mt-4 rounded-xl border p-3 ${
              report.status === "SELESAI"
                ? "border-sage/25 bg-sage-wash"
                : "border-amber/25 bg-amber-wash"
            }`}
          >
            <p
              className={`text-[10px] font-bold uppercase tracking-[0.1em] ${
                report.status === "SELESAI" ? "text-sage" : "text-amber"
              }`}
            >
              Tanggapan Resmi Pengurus RT
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink">
              {report.adminNote}
            </p>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpvote(report.id)}
              aria-pressed={hasVoted}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors active:scale-[0.98] ${
                hasVoted
                  ? "border-rust-ink bg-[#FCEAE4] text-rust-ink"
                  : "border-line bg-paper text-ink hover:border-ink"
              }`}
            >
              <ThumbsUp
                size={13}
                className={hasVoted ? "fill-current" : ""}
                aria-hidden="true"
              />
              Saya Juga Terdampak
              <span className="font-mono tabular-nums">
                {report.upvoteCount}
              </span>
            </button>
            <span className="hidden font-mono text-[10px] text-muted sm:inline">
              {formatDate(report.createdAt)}
            </span>
          </div>

          {isAdmin ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onAdminAction(report)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-2.5 py-1.5 text-xs font-semibold text-chalk transition-colors hover:bg-amber active:scale-[0.98]"
              >
                <Wrench size={13} aria-hidden="true" />
                Tindak Lanjuti
              </button>
              <button
                type="button"
                onClick={() => onDelete(report.id)}
                aria-label={`Hapus aduan ${report.ticketCode}`}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-rust-ink hover:text-rust-ink active:scale-[0.98]"
              >
                <Trash2 size={13} aria-hidden="true" />
                Hapus Aduan
              </button>
            </div>
          ) : canEdit ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onEdit(report)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-ink active:scale-[0.98]"
              >
                <Pencil size={13} aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(report.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-rust-ink hover:text-rust-ink active:scale-[0.98]"
              >
                <Trash2 size={13} aria-hidden="true" />
                Batalkan
              </button>
            </div>
          ) : (
            <span className="font-mono text-[10px] text-muted">
              {report.authorName} · {formatDate(report.createdAt)}
            </span>
          )}
        </div>
      </article>
    </ScrollRevealCard>
  );
}
