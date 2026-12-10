"use client";

import { Menu, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import type { UserProfile } from "@/types/report";

interface NavbarHeaderProps {
  user: UserProfile;
  onOpenSidebar: () => void;
}

export function NavbarHeader({ user, onOpenSidebar }: NavbarHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isAdmin = user.role === "ADMIN";

  return (
    <header
      className={`sticky top-0 z-30 border-b transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        scrolled
          ? "border-[#E2DFD7] bg-[#F7F6F2]/85 py-2.5 backdrop-blur-md"
          : "border-transparent bg-paper py-4"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Buka menu kampung"
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-chalk text-ink transition-colors hover:border-ink active:scale-[0.98]"
          >
            <Menu size={19} strokeWidth={2} aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="truncate font-display text-[17px] font-bold leading-none tracking-[-0.02em] text-ink">
                TITIKWARGA
              </span>
              <span
                className={`hidden shrink-0 font-mono text-[10px] tracking-tight text-muted transition-opacity duration-200 sm:inline ${
                  scrolled ? "opacity-70" : "opacity-100"
                }`}
              >
                RT 03 / RW 05
              </span>
            </div>
            <p className="mt-0.5 truncate text-[11px] text-muted sm:hidden">
              RT 03 / RW 05
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label={`Peran aktif: ${isAdmin ? "Admin RT" : "Warga"}. Buka switcher peran`}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-transform active:scale-[0.98] ${
            isAdmin
              ? "bg-amber-wash text-amber hover:bg-amber hover:text-chalk"
              : "bg-sage-wash text-sage hover:bg-sage hover:text-chalk"
          }`}
        >
          {isAdmin ? (
            <ShieldCheck size={14} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <UserRound size={14} strokeWidth={2.2} aria-hidden="true" />
          )}
          {isAdmin ? "Admin RT" : "Warga"}
        </button>
      </div>
    </header>
  );
}
