"use client";

import { ChevronDown, Search, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdminActionModal } from "@/components/AdminActionModal";
import { FloatingControls } from "@/components/FloatingControls";
import { FirstLoadItem, FirstLoadStagger } from "@/components/MotionPrimitives";
import { KampungSummaryStrip } from "@/components/KampungSummaryStrip";
import { NavbarHeader } from "@/components/NavbarHeader";
import { ReportCard } from "@/components/ReportCard";
import { ReportFormModal } from "@/components/ReportFormModal";
import { SidebarDrawer } from "@/components/SidebarDrawer";
import { Toast, type ToastMessage } from "@/components/Toast";
import { demoWarga, mockReports } from "@/data/mockReports";
import { authService } from "@/services/authService";
import { reportService } from "@/services/reportService";
import type {
  CreateReportInput,
  Report,
  ReportCategory,
  ReportStatus,
  ReportUrgency,
  SortOption,
  UserProfile,
  UserRole,
} from "@/types/report";

const STATUS_CHIPS: Array<{ label: string; value: ReportStatus | "ALL" }> = [
  { label: "Semua", value: "ALL" },
  { label: "Menunggu", value: "MENUNGGU" },
  { label: "Diproses", value: "DIPROSES" },
  { label: "Selesai", value: "SELESAI" },
];

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: "most-upvoted", label: "Dukungan Terbanyak" },
  { value: "newest", label: "Terbaru" },
  { value: "urgent-first", label: "Paling Darurat" },
];

const URGENCY_RANK: Record<ReportUrgency, number> = {
  Darurat: 0,
  Mendesak: 1,
  Normal: 2,
};

const STATUS_LABEL: Record<ReportStatus, string> = {
  MENUNGGU: "Menunggu",
  DIPROSES: "Diproses",
  SELESAI: "Selesai",
};

type FormState = { mode: "create" | "edit"; report: Report | null } | null;

export default function Home() {
  // SSR-safe initial values: identical to what the services return on the server.
  const [user, setUser] = useState<UserProfile>(demoWarga);
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [statusFilter, setStatusFilter] = useState<ReportStatus | "ALL">("ALL");
  const [categoryFilter, setCategoryFilter] = useState<ReportCategory | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("most-upvoted");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formState, setFormState] = useState<FormState>(null);
  const [adminTarget, setAdminTarget] = useState<Report | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastId = useRef(0);
  const showToast = useCallback((text: string) => {
    toastId.current += 1;
    setToast({ id: toastId.current, text });
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([authService.getCurrentUser(), reportService.getAllReports()]).then(
      ([currentUser, storedReports]) => {
        if (!active) return;
        setUser(currentUser);
        setReports(storedReports);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const closeForm = useCallback(() => setFormState(null), []);
  const closeAdmin = useCallback(() => setAdminTarget(null), []);

  const counts = useMemo(
    () => ({
      needsAction: reports.filter((report) => report.status === "MENUNGGU").length,
      inProgress: reports.filter((report) => report.status === "DIPROSES").length,
      completed: reports.filter((report) => report.status === "SELESAI").length,
    }),
    [reports],
  );

  const visibleReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = reports.filter((report) => {
      if (statusFilter !== "ALL" && report.status !== statusFilter) return false;
      if (categoryFilter && report.category !== categoryFilter) return false;
      if (!query) return true;

      return [
        report.ticketCode,
        report.title,
        report.locationDetail,
        report.description,
        report.authorName,
        report.category,
      ].some((value) => value.toLowerCase().includes(query));
    });

    return [...filtered].sort((a, b) => {
      if (sort === "most-upvoted") {
        return (
          b.upvoteCount - a.upvoteCount ||
          b.createdAt.localeCompare(a.createdAt)
        );
      }
      if (sort === "newest") {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return (
        URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] ||
        b.upvoteCount - a.upvoteCount
      );
    });
  }, [reports, statusFilter, categoryFilter, search, sort]);

  const handleSwitchRole = async (role: UserRole) => {
    const nextUser = await authService.switchRole(role);
    setUser(nextUser);
    showToast(
      role === "ADMIN"
        ? "Mode Admin RT aktif. Anda dapat menindaklanjuti aduan."
        : "Mode Warga aktif. Anda dapat mengirim dan mendukung laporan.",
    );
  };

  const handleLoginCustom = async (name: string, block: string) => {
    const nextUser = await authService.loginCustomWarga(name, block);
    setUser(nextUser);
    showToast(`Selamat datang, ${nextUser.name}.`);
    setSidebarOpen(false);
  };

  const handleResetData = async () => {
    const fresh = await reportService.resetDemoData();
    setReports(fresh);
    setUser(await authService.getCurrentUser());
    setStatusFilter("ALL");
    setCategoryFilter(null);
    setSearch("");
    showToast("Data simulasi kampung berhasil dikembalikan ke awal.");
    setSidebarOpen(false);
  };

  const handleUpvote = async (reportId: string) => {
    const updated = await reportService.toggleUpvote(reportId, user.id);
    if (!updated) return;
    setReports(await reportService.getAllReports());
    showToast(
      updated.upvotedBy.includes(user.id)
        ? `Dukungan untuk ${updated.ticketCode} ditambahkan.`
        : `Dukungan untuk ${updated.ticketCode} dibatalkan.`,
    );
  };

  const handleDelete = async (reportId: string) => {
    const target = reports.find((report) => report.id === reportId);
    if (!target) return;
    const confirmed = window.confirm(
      `Hapus ${target.ticketCode} — "${target.title}"? Tindakan ini tidak dapat dibatalkan.`,
    );
    if (!confirmed) return;

    await reportService.deleteReport(reportId);
    setReports(await reportService.getAllReports());
    showToast(`${target.ticketCode} dihapus dari rekap kampung.`);
  };

  const handleSubmitReport = async (input: CreateReportInput) => {
    if (formState?.mode === "edit" && formState.report) {
      await reportService.updateReport(formState.report.id, input);
      showToast("Laporan berhasil diperbarui.");
    } else {
      await reportService.createReport(input, user);
      showToast("Laporan terkirim ke pengurus RT.");
    }
    setReports(await reportService.getAllReports());
  };

  const handleAdminSubmit = async (status: ReportStatus, adminNote: string) => {
    if (!adminTarget) return;
    await reportService.updateStatusAndNote(adminTarget.id, status, adminNote);
    setReports(await reportService.getAllReports());
    showToast(
      `${adminTarget.ticketCode} diperbarui menjadi ${STATUS_LABEL[status]}.`,
    );
  };

  const handleExportCsv = () => {
    const header = [
      "Tiket",
      "Judul",
      "Kategori",
      "Lokasi",
      "Urgensi",
      "Status",
      "Dukungan",
      "Pelapor",
      "Dibuat",
      "Catatan RT",
    ];
    const rows = visibleReports.map((report) => [
      report.ticketCode,
      report.title,
      report.category,
      report.locationDetail,
      report.urgency,
      STATUS_LABEL[report.status],
      report.upvoteCount,
      report.authorName,
      report.createdAt,
      report.adminNote ?? "",
    ]);
    const escapeCell = (value: string | number) =>
      `"${String(value).replace(/"/g, '""')}"`;
    const csv = [header, ...rows]
      .map((row) => row.map(escapeCell).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-titikwarga-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast(`Rekap ${visibleReports.length} laporan diekspor ke CSV.`);
  };

  const clearFilters = () => {
    setStatusFilter("ALL");
    setCategoryFilter(null);
    setSearch("");
  };

  return (
    <div className="min-h-screen bg-paper">
      <main className="mx-auto w-full max-w-2xl bg-paper shadow-[0_0_60px_-30px_rgba(24,25,28,0.25)]">
        <NavbarHeader
          user={user}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <FirstLoadStagger className="space-y-5 px-4 pb-36 pt-5">
          <FirstLoadItem>
            <KampungSummaryStrip
              needsAction={counts.needsAction}
              inProgress={counts.inProgress}
              completed={counts.completed}
            />
          </FirstLoadItem>

          <FirstLoadItem>
            <div className="space-y-3">
              <div className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <label htmlFor="cari-laporan" className="sr-only">
                  Cari laporan
                </label>
                <input
                  id="cari-laporan"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari tiket, gang, atau kata kunci…"
                  className="w-full rounded-xl border border-line bg-chalk py-3 pl-9 pr-9 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-ink"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Hapus pencarian"
                    className="absolute right-1.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {STATUS_CHIPS.map((chip) => {
                  const active = statusFilter === chip.value;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setStatusFilter(chip.value)}
                      aria-pressed={active}
                      className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors active:scale-[0.98] ${
                        active
                          ? "border-ink bg-ink text-chalk"
                          : "border-line bg-chalk text-muted hover:border-ink hover:text-ink"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs text-muted">
                  <span className="font-mono tabular-nums text-ink">
                    {visibleReports.length}
                  </span>
                  laporan ditampilkan
                  {categoryFilter && (
                    <button
                      type="button"
                      onClick={() => setCategoryFilter(null)}
                      className="inline-flex items-center gap-1 rounded-full bg-paper px-2 py-0.5 text-[10px] font-semibold text-ink hover:bg-line"
                    >
                      {categoryFilter}
                      <X size={10} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <div className="relative">
                  <label htmlFor="urutan-laporan" className="sr-only">
                    Urutkan laporan
                  </label>
                  <select
                    id="urutan-laporan"
                    value={sort}
                    onChange={(event) => setSort(event.target.value as SortOption)}
                    className="appearance-none rounded-lg border border-line bg-chalk py-1.5 pl-2.5 pr-7 text-xs font-semibold text-ink outline-none focus:border-ink"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={13}
                    className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-muted"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </FirstLoadItem>

          <FirstLoadItem>
            <h1 className="font-display text-2xl font-bold leading-none tracking-[-0.03em] text-ink">
              Laporan Kampung
            </h1>
          </FirstLoadItem>

          <FirstLoadItem>
            {visibleReports.length > 0 ? (
              <div className="space-y-3">
                {visibleReports.map((report) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                    user={user}
                    onUpvote={handleUpvote}
                    onEdit={(target) =>
                      setFormState({ mode: "edit", report: target })
                    }
                    onDelete={handleDelete}
                    onAdminAction={setAdminTarget}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-line bg-chalk p-6 text-center">
                <p className="font-display text-base font-bold text-ink">
                  Belum ada laporan di sini
                </p>
                <p className="mt-1 text-sm text-muted">
                  Coba kata kunci lain atau kosongkan filter untuk melihat semua
                  aduan kampung.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-4 rounded-lg border border-line px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-ink"
                >
                  Hapus filter
                </button>
              </div>
            )}
          </FirstLoadItem>
        </FirstLoadStagger>
      </main>

      <SidebarDrawer
        open={sidebarOpen}
        onClose={closeSidebar}
        user={user}
        reports={reports}
        activeCategory={categoryFilter}
        onSelectCategory={setCategoryFilter}
        onSwitchRole={handleSwitchRole}
        onLoginCustom={handleLoginCustom}
        onResetData={handleResetData}
      />

      <ReportFormModal
        open={formState !== null}
        mode={formState?.mode ?? "create"}
        report={formState?.report ?? null}
        onClose={closeForm}
        onSubmit={handleSubmitReport}
      />

      <AdminActionModal
        open={adminTarget !== null}
        report={adminTarget}
        onClose={closeAdmin}
        onSubmit={handleAdminSubmit}
      />

      <FloatingControls
        isAdmin={user.role === "ADMIN"}
        onAddReport={() => setFormState({ mode: "create", report: null })}
        onExportCsv={handleExportCsv}
      />

      <Toast toast={toast} />
    </div>
  );
}
