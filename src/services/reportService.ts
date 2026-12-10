import { mockReports } from "@/data/mockReports";
import type {
  CreateReportInput,
  Report,
  ReportStatus,
  UpdateReportInput,
  UserProfile,
} from "@/types/report";
import { authService } from "./authService";

const REPORTS_KEY = "titikwarga:reports";

/**
 * Async service layer mirroring the future NestJS REST endpoints.
 * Data lives in localStorage on the client; on the server we return the
 * seeded mock data so SSR and the first client render stay identical.
 */

function cloneReport(report: Report): Report {
  return { ...report, upvotedBy: [...report.upvotedBy] };
}

function cloneReports(reports: Report[]): Report[] {
  return reports.map(cloneReport);
}

function isReport(value: unknown): value is Report {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.ticketCode === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.upvoteCount === "number" &&
    Array.isArray(candidate.upvotedBy)
  );
}

function readReports(): Report[] {
  if (typeof window === "undefined") return cloneReports(mockReports);

  try {
    const raw = window.localStorage.getItem(REPORTS_KEY);
    if (!raw) {
      const seeded = cloneReports(mockReports);
      window.localStorage.setItem(REPORTS_KEY, JSON.stringify(seeded));
      return seeded;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return cloneReports(mockReports);

    return parsed.filter(isReport).map(cloneReport);
  } catch {
    // Corrupted or unavailable storage: fall back to the demo dataset.
    return cloneReports(mockReports);
  }
}

function writeReports(reports: Report[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // Private mode / quota errors: keep returning the in-memory result.
  }
}

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function nextTicketCode(reports: Report[]): string {
  const highest = reports.reduce((max, report) => {
    const match = /^#RT03-(\d+)$/.exec(report.ticketCode);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);

  return `#RT03-${String(highest + 1).padStart(3, "0")}`;
}

export const reportService = {
  async getAllReports(): Promise<Report[]> {
    return readReports();
  },

  /** Creates a report for the active user (or an explicit author override). */
  async createReport(
    input: CreateReportInput,
    author?: UserProfile,
  ): Promise<Report> {
    const reports = readReports();
    const reporter = author ?? (await authService.getCurrentUser());
    const now = new Date().toISOString();

    const report: Report = {
      id: `report-${createId()}`,
      ticketCode: nextTicketCode(reports),
      title: input.title.trim(),
      category: input.category,
      locationDetail: input.locationDetail.trim(),
      urgency: input.urgency,
      status: "MENUNGGU",
      description: input.description.trim(),
      upvoteCount: 1,
      upvotedBy: [reporter.id],
      authorId: reporter.id,
      authorName: reporter.name,
      authorBlock: reporter.block,
      createdAt: now,
      updatedAt: now,
    };

    writeReports([report, ...reports]);
    return cloneReport(report);
  },

  /** Edits warga-owned fields. Returns null when the report does not exist. */
  async updateReport(
    id: string,
    updates: UpdateReportInput,
  ): Promise<Report | null> {
    const reports = readReports();
    const index = reports.findIndex((report) => report.id === id);
    if (index === -1) return null;

    const updated: Report = {
      ...reports[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    reports[index] = updated;
    writeReports(reports);
    return cloneReport(updated);
  },

  /** Admin action: set status and (optionally) replace the official note. */
  async updateStatusAndNote(
    id: string,
    status: ReportStatus,
    adminNote?: string,
  ): Promise<Report | null> {
    const reports = readReports();
    const index = reports.findIndex((report) => report.id === id);
    if (index === -1) return null;

    const updated: Report = {
      ...reports[index],
      status,
      updatedAt: new Date().toISOString(),
    };
    if (adminNote !== undefined) updated.adminNote = adminNote;

    reports[index] = updated;
    writeReports(reports);
    return cloneReport(updated);
  },

  /** Adds or removes a neighbour's support. Returns null for unknown reports. */
  async toggleUpvote(reportId: string, userId: string): Promise<Report | null> {
    const reports = readReports();
    const index = reports.findIndex((report) => report.id === reportId);
    if (index === -1) return null;

    const current = reports[index];
    const hasVoted = current.upvotedBy.includes(userId);
    const upvotedBy = hasVoted
      ? current.upvotedBy.filter((id) => id !== userId)
      : [...current.upvotedBy, userId];

    const updated: Report = {
      ...current,
      upvotedBy,
      upvoteCount: upvotedBy.length,
      updatedAt: new Date().toISOString(),
    };

    reports[index] = updated;
    writeReports(reports);
    return cloneReport(updated);
  },

  async deleteReport(id: string): Promise<boolean> {
    const reports = readReports();
    const remaining = reports.filter((report) => report.id !== id);
    if (remaining.length === reports.length) return false;

    writeReports(remaining);
    return true;
  },

  /** Restores the six demo reports (useful for a "reset demo" button). */
  async resetDemoData(): Promise<Report[]> {
    const fresh = cloneReports(mockReports);
    writeReports(fresh);
    return cloneReports(fresh);
  },
};

export default reportService;
