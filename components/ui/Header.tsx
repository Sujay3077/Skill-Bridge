"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AlertTriangle, Menu, RotateCcw, X } from "lucide-react";
import { exitDemoMode } from "@/lib/demo";
import { clearAllData } from "@/lib/storage";
import { useSkillBridgeStore } from "@/lib/useSkillBridgeStore";
import { Badge } from "./Badge";
import { cn } from "./cn";

export interface HeaderProps {
  demoMode?: boolean;
  showReset?: boolean;
  onReset?: () => void;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/profile", label: "Profile" },
  { href: "/roles", label: "Roles" },
];

export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-sans text-[1.18rem] font-extrabold tracking-[-0.07em] text-linen",
        className
      )}
    >
      <span>skill</span>
      <span className="text-tangerine px-[2px]" aria-hidden="true">
        /
      </span>
      <span>bridge</span>
    </span>
  );
}

export function Header({
  demoMode,
  showReset,
  onReset,
}: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const store = useSkillBridgeStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    if (mobileOpen) {
      setMobileOpen(false);
    }
    if (confirmResetOpen) {
      setConfirmResetOpen(false);
    }
  }

  const effectiveDemoMode = demoMode ?? store.demoMode;
  const hasSavedProfile = store.hydrated && store.profile !== null;
  const effectiveShowReset = showReset ?? (hasSavedProfile || effectiveDemoMode);

  const openResetModal = () => {
    setMobileOpen(false);
    setConfirmResetOpen(true);
  };

  const confirmReset = () => {
    setConfirmResetOpen(false);
    setMobileOpen(false);
    if (onReset) {
      onReset();
      return;
    }
    clearAllData();
    router.push("/");
  };

  const handleExitDemo = () => {
    setMobileOpen(false);
    exitDemoMode();
    router.push("/profile");
  };

  useEffect(() => {
    if (!mobileOpen && !confirmResetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setConfirmResetOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, confirmResetOpen]);

  return (
    <>
      <header className="relative z-20 w-full max-w-[1180px] mx-auto px-3 sm:px-6 h-[70px] sm:h-[84px] flex items-center justify-between gap-3 border-b border-line-dark">
        <div className="flex items-center gap-2 lg:gap-3 min-w-0 shrink-0">
          <Link
            href="/"
            aria-label="SkillBridge home"
            className="shrink-0 focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2 rounded-input"
          >
            <BrandWordmark />
          </Link>

          {effectiveDemoMode && (
            <div className="hidden sm:inline-flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExitDemo}
                title="Demo Mode active — click to exit & start own profile"
                aria-label="Demo Mode active — exit and start own profile"
                className="cursor-pointer rounded-pill focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
              >
                <Badge variant="demo">DEMO MODE</Badge>
              </button>
              <button
                type="button"
                onClick={handleExitDemo}
                className="hidden lg:inline text-[11px] font-mono text-muted-light hover:text-tangerine underline underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
              >
                Exit &amp; start own profile
              </button>
            </div>
          )}
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-6 shrink-0"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "py-1.5 text-[13px] font-semibold border-b-2 transition-all duration-200",
                  isActive
                    ? "text-tangerine border-tangerine opacity-100"
                    : "text-linen border-transparent opacity-70 hover:opacity-100"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Utility Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {effectiveDemoMode && (
            <span className="sm:hidden" title="Demo Mode active">
              <Badge variant="demo">DEMO MODE</Badge>
            </span>
          )}

          {effectiveShowReset && (
            <button
              type="button"
              onClick={openResetModal}
              aria-label="Reset data"
              className="hidden md:inline-flex items-center gap-1.5 rounded-pill px-3.5 py-2 min-h-[44px] bg-black-hole text-linen border border-line-dark text-xs font-bold hover:border-linen transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset data</span>
            </button>
          )}

          <Link
            href="/profile"
            className="hidden md:inline-flex items-center justify-center rounded-pill px-[18px] py-2.5 min-h-[44px] bg-black-hole text-linen border border-line-dark text-xs font-extrabold tracking-[-0.01em] hover:-translate-y-0.5 hover:border-linen transition-all duration-200 whitespace-nowrap"
          >
            {hasSavedProfile ? "Edit profile →" : "Start profile →"}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            aria-expanded={mobileOpen}
            aria-controls="sb-mobile-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-input border border-line-dark bg-transparent text-linen hover:border-linen transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer (<= 768px) */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-void/80 backdrop-blur-sm md:hidden"
          />
          <div
            id="sb-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="fixed top-0 right-0 bottom-0 z-50 w-[min(320px,85vw)] bg-black-hole border-l border-line-dark p-6 flex flex-col gap-5 shadow-drawer md:hidden"
          >
            <div className="flex items-center justify-between pb-4 border-b border-line-dark">
              <BrandWordmark />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-input text-tangerine hover:bg-tangerine/10 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {effectiveDemoMode && (
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-line-dark">
                <Badge variant="demo">DEMO MODE</Badge>
                <button
                  type="button"
                  onClick={handleExitDemo}
                  className="text-xs font-mono text-tangerine hover:underline underline-offset-4 cursor-pointer"
                >
                  Exit &amp; start own profile
                </button>
              </div>
            )}

            <nav aria-label="Mobile primary navigation" className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const isActive =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "px-3.5 py-2.5 min-h-[44px] flex items-center rounded-input text-[15px] font-semibold transition-colors",
                      isActive
                        ? "bg-tangerine/15 text-tangerine"
                        : "text-linen/85 hover:bg-tangerine/10 hover:text-tangerine"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto pt-4 border-t border-line-dark flex flex-col gap-2.5">
              <Link
                href="/profile"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center rounded-pill px-5 py-3 min-h-[44px] bg-tangerine text-ink font-extrabold text-xs hover:bg-tangerine-hover hover:text-linen transition-colors"
              >
                {hasSavedProfile ? "Edit profile →" : "Start profile →"}
              </Link>

              {effectiveShowReset && (
                <button
                  type="button"
                  onClick={openResetModal}
                  className="inline-flex items-center justify-center gap-2 rounded-pill px-5 py-3 min-h-[44px] bg-black-soft text-linen border border-line-dark font-extrabold text-xs hover:border-linen transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset data</span>
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {/* Accessible Reset Data Confirmation Modal */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            aria-hidden="true"
            onClick={() => setConfirmResetOpen(false)}
            className="fixed inset-0 bg-void/80 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sb-reset-dialog-title"
            aria-describedby="sb-reset-dialog-desc"
            className="relative z-10 w-full max-w-md rounded-card bg-black-hole border border-line-dark p-6 sm:p-7 shadow-elevated space-y-5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-panel bg-tangerine/15 border border-tangerine/40 text-tangerine">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h2
                  id="sb-reset-dialog-title"
                  className="font-display text-2xl sm:text-3xl text-linen uppercase leading-none"
                >
                  Reset All Local Data?
                </h2>
                <p
                  id="sb-reset-dialog-desc"
                  className="text-sm text-muted-light leading-relaxed"
                >
                  This clears your saved profile, role matches, roadmaps, and
                  checked week tasks from browser storage and returns you to
                  Home.
                </p>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-line-dark">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="inline-flex items-center justify-center rounded-pill px-5 py-2.5 min-h-[44px] bg-black-soft text-linen border border-line-dark text-xs font-bold hover:border-linen transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
              >
                Keep my data
              </button>
              <button
                type="button"
                onClick={confirmReset}
                className="inline-flex items-center justify-center gap-1.5 rounded-pill px-5 py-2.5 min-h-[44px] bg-tangerine text-ink text-xs font-extrabold hover:bg-tangerine-hover hover:text-linen transition-colors cursor-pointer focus-visible:outline-[3px] focus-visible:outline-focus focus-visible:outline-offset-2"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Yes, reset all data</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
