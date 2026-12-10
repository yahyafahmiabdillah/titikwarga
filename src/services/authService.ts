import { demoAdmin, demoWarga } from "@/data/mockReports";
import type { UserProfile, UserRole } from "@/types/report";

const CURRENT_USER_KEY = "titikwarga:current-user";

/**
 * All methods are async on purpose: they are a drop-in contract for the
 * future NestJS auth endpoints. localStorage is only touched in the browser
 * so server rendering stays deterministic (no hydration mismatch).
 */

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function initialsFrom(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "W";
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toUpperCase() ?? "")
    .join("");
}

function readUser(): UserProfile | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;

    const user = parsed as Partial<UserProfile>;
    if (
      typeof user.id !== "string" ||
      typeof user.name !== "string" ||
      typeof user.block !== "string" ||
      typeof user.avatarInitials !== "string" ||
      (user.role !== "WARGA" && user.role !== "ADMIN")
    ) {
      return null;
    }

    return user as UserProfile;
  } catch {
    // Corrupted or unavailable storage: fall back to the demo warga.
    return null;
  }
}

function persistUser(user: UserProfile): UserProfile {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    } catch {
      // Private mode / quota errors: keep the in-memory result anyway.
    }
  }
  return user;
}

export const authService = {
  /** Returns the persisted user, or the default warga on the server / first visit. */
  async getCurrentUser(): Promise<UserProfile> {
    return readUser() ?? demoWarga;
  },

  /** Switches between the two built-in demo accounts. */
  async switchRole(role: UserRole): Promise<UserProfile> {
    return persistUser(role === "ADMIN" ? demoAdmin : demoWarga);
  },

  /** Creates a custom warga session from a name and RT/block. */
  async loginCustomWarga(name: string, block: string): Promise<UserProfile> {
    const cleanName = name.trim() || demoWarga.name;
    const cleanBlock = block.trim() || demoWarga.block;

    const user: UserProfile = {
      id: `user-warga-custom-${createId()}`,
      name: cleanName,
      block: cleanBlock,
      role: "WARGA",
      avatarInitials: initialsFrom(cleanName),
    };

    return persistUser(user);
  },
};

export default authService;
