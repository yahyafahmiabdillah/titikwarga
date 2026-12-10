"use client";

import { Check, Clock3, Wrench } from "lucide-react";
import type { ReactNode } from "react";

interface KampungSummaryStripProps {
  needsAction: number;
  inProgress: number;
  completed: number;
}

interface SummaryTileProps {
  label: string;
  value: number;
  icon: ReactNode;
  tone: "rust" | "amber" | "sage";
}

function SummaryTile({ label, value, icon, tone }: SummaryTileProps) {
  const toneClass = {
    rust: "text-rust-ink",
    amber: "text-amber",
    sage: "text-sage",
  }[tone];

  return (
    <div className="rounded-xl border border-line bg-chalk px-3 py-3">
      <div className="flex items-center justify-between gap-1">
        <span className="text-[10px] font-semibold uppercase leading-tight tracking-[0.06em] text-muted">
          {label}
        </span>
        <span className={toneClass} aria-hidden="true">
          {icon}
        </span>
      </div>
      <p className="mt-2 font-mono text-[26px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-ink">
        {String(value).padStart(2, "0")}
      </p>
    </div>
  );
}

export function KampungSummaryStrip({
  needsAction,
  inProgress,
  completed,
}: KampungSummaryStripProps) {
  return (
    <section aria-label="Ringkasan laporan kampung" className="grid grid-cols-3 gap-2">
      <SummaryTile
        label="Perlu Tindakan"
        value={needsAction}
        tone="rust"
        icon={<Clock3 size={14} strokeWidth={2.4} />}
      />
      <SummaryTile
        label="Sedang Dikerjakan"
        value={inProgress}
        tone="amber"
        icon={<Wrench size={14} strokeWidth={2.4} />}
      />
      <SummaryTile
        label="Tuntas"
        value={completed}
        tone="sage"
        icon={<Check size={15} strokeWidth={2.8} />}
      />
    </section>
  );
}
