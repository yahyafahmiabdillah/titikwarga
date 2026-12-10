"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Phone, RotateCcw, ShieldCheck, UserRound, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import type {
  Report,
  ReportCategory,
  UserProfile,
  UserRole,
} from "@/types/report";
import { useDialogBehavior } from "./useDialogBehavior";

const CATEGORIES: ReportCategory[] = [
  "Jalan & Paving",
  "Lampu PJU",
  "Saluran Air",
  "Kebersihan",
  "Keamanan",
];

const CONTACTS = [
  { label: "Ketua RT 03", number: "0812-0000-0303" },
  { label: "Pos Kamling", number: "0812-0000-0304" },
  { label: "Petugas Kebersihan", number: "0812-0000-0305" },
];

interface SidebarDrawerProps {
  open: boolean;
  onClose: () => void;
  user: UserProfile;
  reports: Report[];
  activeCategory: ReportCategory | null;
  onSelectCategory: (category: ReportCategory | null) => void;
  onSwitchRole: (role: UserRole) => void;
  onLoginCustom: (name: string, block: string) => void;
  onResetData: () => void;
}

export function SidebarDrawer({
  open,
  onClose,
  user,
  reports,
  activeCategory,
  onSelectCategory,
  onSwitchRole,
  onLoginCustom,
  onResetData,
}: SidebarDrawerProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const [name, setName] = useState("");
  const [block, setBlock] = useState("");

  useDialogBehavior(open, onClose);

  const handleCustomLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onLoginCustom(name, block);
    setName("");
    setBlock("");
  };

  const handleCategory = (category: ReportCategory | null) => {
    onSelectCategory(category);
    onClose();
  };

  const duration = reduceMotion ? 0 : 0.32;

  return (
    <AnimatePresence>
      {open && [
        <motion.div
            key="drawer-backdrop"
            className="fixed inset-0 z-40 bg-ink/35 backdrop-blur-xs"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
          />,
          <motion.aside
            key="drawer-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Menu kampung"
            className="fixed inset-y-0 left-0 z-50 flex w-[min(88vw,22rem)] flex-col border-r border-line bg-paper"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <div>
                <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
                  Menu Kampung
                </p>
                <p className="font-mono text-[10px] text-muted">
                  RT 03 / RW 05
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu"
                className="grid size-11 place-items-center rounded-full border border-line bg-chalk text-ink transition-colors hover:border-ink active:scale-95"
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              <section aria-labelledby="profil-warga">
                <h2
                  id="profil-warga"
                  className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted"
                >
                  Profil & Peran
                </h2>
                <div className="rounded-xl border border-line bg-chalk p-4">
                  <div className="flex items-center gap-3">
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-ink font-display text-sm font-bold text-chalk">
                      {user.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted">{user.block}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onSwitchRole("WARGA")}
                      aria-pressed={user.role === "WARGA"}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors active:scale-[0.98] ${
                        user.role === "WARGA"
                          ? "border-sage bg-sage text-chalk"
                          : "border-line bg-paper text-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      <UserRound size={14} aria-hidden="true" />
                      Warga
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchRole("ADMIN")}
                      aria-pressed={user.role === "ADMIN"}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-xs font-semibold transition-colors active:scale-[0.98] ${
                        user.role === "ADMIN"
                          ? "border-amber bg-amber text-chalk"
                          : "border-line bg-paper text-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      <ShieldCheck size={14} aria-hidden="true" />
                      Admin RT
                    </button>
                  </div>

                  <form onSubmit={handleCustomLogin} className="mt-4 space-y-2">
                    <p className="text-[11px] leading-snug text-muted">
                      Masuk dengan nama & gang sendiri:
                    </p>
                    <label className="sr-only" htmlFor="custom-name">
                      Nama warga
                    </label>
                    <input
                      id="custom-name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Nama lengkap"
                      className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-ink"
                    />
                    <label className="sr-only" htmlFor="custom-block">
                      Nomor rumah atau gang
                    </label>
                    <input
                      id="custom-block"
                      value={block}
                      onChange={(event) => setBlock(event.target.value)}
                      placeholder="Gang Melati No. 8"
                      className="w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-ink"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-chalk transition-colors hover:bg-rust active:scale-[0.98]"
                    >
                      Masuk sebagai Warga
                    </button>
                  </form>
                </div>
              </section>

              <section aria-labelledby="filter-kategori">
                <h2
                  id="filter-kategori"
                  className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted"
                >
                  Filter Fasilitas
                </h2>
                <nav className="space-y-1">
                  {[
                    { label: "Semua Laporan", value: null, count: reports.length },
                    ...CATEGORIES.map((category) => ({
                      label: category,
                      value: category,
                      count: reports.filter((report) => report.category === category)
                        .length,
                    })),
                  ].map((item) => {
                    const active =
                      item.value === null
                        ? activeCategory === null
                        : activeCategory === item.value;

                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleCategory(item.value)}
                        aria-current={active ? "page" : undefined}
                        className={`flex w-full items-center justify-between rounded-lg border px-3 py-2.5 text-left text-sm transition-colors active:scale-[0.99] ${
                          active
                            ? "border-ink bg-ink text-chalk"
                            : "border-line bg-chalk text-ink hover:border-ink"
                        }`}
                      >
                        <span className="font-medium">{item.label}</span>
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            active ? "text-chalk/70" : "text-muted"
                          }`}
                        >
                          {item.count}
                        </span>
                      </button>
                    );
                  })}
                </nav>
              </section>

              <section aria-labelledby="kontak-darurat">
                <h2
                  id="kontak-darurat"
                  className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted"
                >
                  Info Darurat Kampung
                </h2>
                <div className="rounded-xl border border-line bg-chalk p-3">
                  <ul className="divide-y divide-line">
                    {CONTACTS.map((contact) => (
                      <li key={contact.label}>
                        <a
                          href={`tel:${contact.number.replace(/-/g, "")}`}
                          className="flex items-center justify-between gap-2 py-2.5 text-sm text-ink transition-colors hover:text-rust-ink"
                        >
                          <span className="flex items-center gap-2">
                            <Phone size={14} className="text-rust" aria-hidden="true" />
                            {contact.label}
                          </span>
                          <span className="font-mono text-xs tabular-nums text-muted">
                            {contact.number}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <p className="pt-2 text-[10px] text-muted">
                    Nomor di atas adalah kontak simulasi untuk demo.
                  </p>
                </div>
              </section>
            </div>

            <div className="border-t border-line bg-paper px-5 py-4">
              <button
                type="button"
                onClick={onResetData}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-rust/40 px-3 py-2.5 text-xs font-semibold text-rust-ink transition-colors hover:border-rust-ink hover:bg-[#FCEAE4] active:scale-[0.99]"
              >
                <RotateCcw size={14} aria-hidden="true" />
                Reset Data Simulasi Kampung
              </button>
            </div>
          </motion.aside>,
      ]}
    </AnimatePresence>
  );
}
