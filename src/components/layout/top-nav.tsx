'use client';

import React from 'react';
import Link from 'next/link';
import { useTenant } from '@/context/tenant-context';
import { useAuth } from '@/context/auth-context';
import { useTheme } from '@/context/theme-context';

export function TopNav({
  onOpenDirectory,
  onOpenLogin,
  onOpenFeedback,
  onOpenGuide
}: {
  onOpenDirectory?: () => void;
  onOpenLogin?: () => void;
  onOpenFeedback?: () => void;
  onOpenGuide?: () => void;
}) {
  const { activeSchool } = useTenant();
  const { activeRole, switchRole, user, isRealSession, sessionError, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-50 bg-surface-container-lowest border-b border-outline-variant shadow-soft-2">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center no-underline cursor-pointer group transition-all duration-[600ms] min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-primary">
                BeltTrack
              </span>
              <span className="font-label text-xs font-bold uppercase tracking-wider text-tertiary px-2 py-0.5 rounded-sm bg-tertiary-container text-tertiary-on-container">
                Martial OS
              </span>
            </div>
            <p className="font-title text-[11px] sm:text-xs text-surface-on-variant font-medium leading-tight">
              Single Source of Truth for Martial Arts Academies
            </p>
          </div>
        </Link>

        {/* Active Tenant Dojo Indicator: only visible after owner has signed in or signed up */}
        {isRealSession && (activeRole === 'owner' || activeRole === 'coach') && activeSchool && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container border border-outline-variant">
            <span className="w-2.5 h-2.5 rounded-full bg-tertiary animate-pulse" />
            <span className="font-title text-xs font-semibold text-surface-foreground">
              {activeSchool.name}
            </span>
            <span className="font-label text-xs font-bold px-2 py-0.5 rounded bg-primary text-primary-foreground">
              {activeSchool.registration_code}
            </span>
          </div>
        )}

        {/* Persona Switcher, Actions & Auth */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto justify-center sm:justify-end">
          {/* Public School Directory Trigger: hidden when owner or student has signed in or signed up */}
          {!isRealSession && (
            <button
              type="button"
              onClick={onOpenDirectory}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-label font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high hover:shadow-soft transition-all duration-[600ms]"
            >
              <svg className="w-3.5 h-3.5 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              Public Directory
            </button>
          )}

          {/* Role Preview Segment Selector: hidden after owner or student signs in or signs up */}
          {!isRealSession && (
            <div
              role="group"
              aria-label="Simulate Persona Role"
              className="flex items-center gap-0.5 rounded-[0.625rem] bg-surface-container border border-outline-variant p-0.5 w-full sm:w-auto justify-center"
            >
              {[
                {
                  role: 'owner' as const,
                  label: 'Owner / Head Coach',
                  isActive: activeRole === 'owner' || activeRole === 'coach',
                },
                {
                  role: 'student' as const,
                  label: 'Student / Guardian',
                  isActive: activeRole === 'student' || activeRole === 'guardian',
                },
              ].map(({ role: r, label, isActive }) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => switchRole(r)}
                  className={`flex-1 sm:flex-initial px-2.5 sm:px-3 py-1 rounded-[10px] text-[11px] sm:text-xs font-label font-medium transition-all text-center ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-soft-2'
                      : 'text-surface-on-variant hover:text-surface-foreground hover:shadow-soft'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {sessionError && (
            <span
              role="alert"
              className="w-full sm:w-auto text-center text-[11px] font-label font-semibold px-2 py-1 rounded-[10px] bg-error-container text-error-on-container"
            >
              {sessionError}
            </span>
          )}

          {onOpenGuide && (
            <button
              id="btn-open-guide"
              type="button"
              onClick={onOpenGuide}
              aria-label="Open User Guide"
              title="User Guide"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] text-xs font-label font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high hover:shadow-soft transition-all duration-[600ms] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <svg className="w-3.5 h-3.5 text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              <span className="hidden xl:inline">Guide</span>
            </button>
          )}

          {onOpenFeedback && (
            <button
              id="btn-open-feedback"
              type="button"
              onClick={onOpenFeedback}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-label font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high hover:shadow-soft transition-all duration-[600ms] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              <svg className="w-3.5 h-3.5 text-outline" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              Feedback
            </button>
          )}

          <button
            id="btn-toggle-theme"
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] text-xs font-label font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high hover:shadow-soft transition-all duration-[600ms] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
          >
            {isDark ? (
              <svg className="w-3.5 h-3.5 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
              </svg>
            ) : (
              <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
            <span className="hidden md:inline">{isDark ? 'Light' : 'Dark'}</span>
          </button>

          {/* Real Auth Actions */}
          {isRealSession ? (
            <div className="flex items-center gap-2">
              <span className="hidden lg:inline text-xs font-label text-surface-foreground px-2 py-1 rounded bg-surface-container border border-outline-variant truncate max-w-[140px]">
                {user?.fullName || user?.email}
              </span>
              <button
                type="button"
                onClick={() => logout()}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[10px] text-xs font-label font-medium bg-error-container text-error-on-container hover:shadow-soft transition-all duration-[600ms]"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-label font-medium bg-primary text-primary-foreground hover:shadow-soft-2 transition-all duration-[600ms]"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
