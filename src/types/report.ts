/**
 * Domain types for TITIKWARGA.
 *
 * These types mirror the future NestJS DTOs/entities so the service layer can
 * be swapped for real REST calls without changing the UI.
 */

export type UserRole = "WARGA" | "ADMIN";

export interface UserProfile {
  id: string;
  name: string;
  block: string;
  role: UserRole;
  avatarInitials: string;
}

export type ReportCategory =
  | "Jalan & Paving"
  | "Lampu PJU"
  | "Saluran Air"
  | "Kebersihan"
  | "Keamanan";

export type ReportUrgency = "Normal" | "Mendesak" | "Darurat";

export type ReportStatus = "MENUNGGU" | "DIPROSES" | "SELESAI";

export interface Report {
  id: string;
  ticketCode: string;
  title: string;
  category: ReportCategory;
  locationDetail: string;
  urgency: ReportUrgency;
  status: ReportStatus;
  description: string;
  adminNote?: string;
  upvoteCount: number;
  upvotedBy: string[];
  authorId: string;
  authorName: string;
  authorBlock: string;
  createdAt: string;
  updatedAt: string;
}

/** Sorting options used by the report list. */
export type SortOption = "most-upvoted" | "newest" | "urgent-first";

/** Optional filters for the report list. */
export interface ReportFilter {
  status?: ReportStatus;
  category?: ReportCategory;
  search?: string;
}

/** Payload for creating a new report (author is resolved from the session). */
export interface CreateReportInput {
  title: string;
  category: ReportCategory;
  locationDetail: string;
  urgency: ReportUrgency;
  description: string;
}

/** Fields a warga is allowed to edit on their own report. */
export type UpdateReportInput = Partial<CreateReportInput>;
