'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { useAccessibleModal } from './use-accessible-modal';

export type GuideTab = 'quickstart' | 'owner' | 'student' | 'rules';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRegister?: () => void;
  onOpenJoin?: () => void;
  onOpenLogin?: () => void;
  onOpenDirectory?: () => void;
  onOpenFeedback?: () => void;
}

const TABS: { id: GuideTab; label: string }[] = [
  { id: 'quickstart', label: 'Quick Start' },
  { id: 'owner', label: 'Owner / Coach' },
  { id: 'student', label: 'Student & Guardian' },
  { id: 'rules', label: 'Rules & FAQ' }
];

export function UserGuideModal({
  isOpen,
  onClose,
  onOpenRegister,
  onOpenJoin,
  onOpenLogin,
  onOpenDirectory,
  onOpenFeedback
}: UserGuideModalProps) {
  const { activeRole, isRealSession } = useAuth();
  const [activeTab, setActiveTab] = useState<GuideTab>('quickstart');
  const modalRef = useAccessibleModal(isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    if (isRealSession) {
      setActiveTab(activeRole === 'owner' || activeRole === 'coach' ? 'owner' : 'student');
    } else {
      setActiveTab('quickstart');
    }
  }, [isOpen, isRealSession, activeRole]);

  if (!isOpen) return null;

  const jumpTo = (action?: () => void) => {
    onClose();
    if (action) {
      setTimeout(() => action(), 20);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="title-user-guide-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-scrim bg-opacity-60 backdrop-blur-sm"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-2xl p-4 sm:p-6 rounded-xl bg-surface-container-lowest border border-outline-variant shadow-hard-2 max-h-[90vh] flex flex-col focus:outline-none"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-outline-variant">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-[10px] bg-primary text-primary-foreground flex-shrink-0 flex items-center justify-center shadow-soft"
              aria-hidden="true"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </div>
            <div>
              <span className="font-label text-xs font-bold text-tertiary uppercase tracking-wider block">
                Interactive Manual • BeltTrack V2
              </span>
              <h3 id="title-user-guide-modal" className="font-headline text-xl font-bold text-primary">
                BeltTrack User Guide
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-surface-on-variant hover:text-surface-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary rounded p-1 cursor-pointer"
            aria-label="Close user guide modal"
          >
            ✕
          </button>
        </div>

        {/* Role Tabs */}
        <div
          role="tablist"
          aria-label="User Guide Sections"
          className="flex flex-wrap items-center gap-1.5 py-3 border-b border-outline-variant"
        >
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-[10px] font-label text-xs font-medium transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary ${
                  selected
                    ? 'bg-primary text-primary-foreground shadow-soft-2'
                    : 'bg-surface-container text-surface-on-variant hover:text-surface-foreground hover:bg-surface-container-high'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto my-4 pr-1 space-y-4 font-body text-xs text-surface-on-variant leading-relaxed">
          {activeTab === 'quickstart' && (
            <>
              <div className="p-3.5 rounded-lg bg-tertiary-container text-tertiary-on-container border border-outline-variant">
                <strong className="font-title text-xs font-bold block mb-1">
                  Zero-Account Evaluation vs. Live Tenant Mode
                </strong>
                <p>
                  Visitors can explore all role dashboards immediately in <strong>Demo Preview Mode</strong> using sample data, or create an academy/member account to persist live records into PostgreSQL.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                  <h4 className="font-title text-xs font-bold text-primary mb-1">
                    1. Switch Demo Personas &amp; Disciplines
                  </h4>
                  <p>
                    In Demo Preview Mode, toggle the header selector between <strong>Owner / Head Coach</strong> and <strong>Student / Guardian</strong>, or switch disciplines (BJJ, Karate, Taekwondo, Judo, Muay Thai, Krav Maga) in the dashboard bar.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                  <h4 className="font-title text-xs font-bold text-primary mb-1">
                    2. Theme Toggle &amp; Product Feedback
                  </h4>
                  <p>
                    Use the <strong>Dark / Light</strong> toggle in the header anytime (persisted across reloads) and click <strong>Feedback</strong> in the header to report bugs or request improvements directly to the team.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                  <h4 className="font-title text-xs font-bold text-primary mb-1">
                    3. Discover Accredited Schools
                  </h4>
                  <p>
                    Click <strong>Public Directory</strong> in the top navigation to browse listed academies by name, city, and discipline without exposing private student rosters or ledgers.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab === 'owner' && (
            <div className="space-y-2.5">
              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  1. Register a New School Tenant
                </h4>
                <p>
                  Select <strong>Register New School Tenant</strong>, enter your academy name, discipline, city/country, custom Join Code (format <code className="font-label text-primary">WORD-DISC-NUM</code>, e.g. <code className="font-label text-primary">KAIZEN-BJJ-2026</code>), and a strong <strong>15+ character</strong> passphrase. Confirm ownership using the 6-digit email OTP code.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  2. Approve Pending Students &amp; Manage Join Codes
                </h4>
                <p>
                  New student sign-ups start in <strong>PENDING_APPROVAL</strong> status and cannot view rosters or techniques until you authorize them in the <strong>Approvals</strong> modal. Approving a minor automatically activates linked guardian accounts. Owners can also rotate or revoke the school Join Code.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  3. Take Live Roll-Call Attendance &amp; Verify Techniques
                </h4>
                <p>
                  Coaches and owners check students into classes using server-verified timestamps (backdating is blocked) and idempotency keys to prevent double counts. Use the <strong>Curriculum</strong> modal to sign off verified techniques toward the next belt rank and monitor students absent for 10+ days.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  4. Record Immutable Tuition Ledger Entries
                </h4>
                <p>
                  BeltTrack maintains a zero-monetization ledger. Log off-platform settlements (Cash, Bank Transfer, Manual Card) with immutable slugs (<code className="font-label text-primary">REC-YYYY-DISCIPLINE-N</code>). Corrections must be submitted as offsetting reversal entries referencing the original slug.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'student' && (
            <div className="space-y-2.5">
              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  1. Join an Academy Using Your School Join Code
                </h4>
                <p>
                  Click <strong>Join with School Join Code</strong>, enter the alphanumeric code from your head coach, provide your name, email, date of birth, and a <strong>15+ character</strong> passphrase, then verify your email with the 6-digit code.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  2. Pending Approval &amp; Minor Guardian Rules
                </h4>
                <p>
                  Enrolled members remain in <strong>PENDING_APPROVAL</strong> until a coach signs off. For students under 18, check the Minor option and supply Guardian Full Name (guardian accounts receive scoped read-only visibility over dependent progress, attendance, and receipts).
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  3. Track Belt Readiness &amp; Sign In / Reset Password
                </h4>
                <p>
                  Monitor classes attended, minimum days in rank, and coach-verified techniques directly in your portal. Forgot credentials? Open <strong>Sign In</strong> → <strong>Forgot password?</strong> to receive a single-use 6-digit OTP by email (or School Join Code for owners) and update your password inside the modal.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'rules' && (
            <div className="space-y-2.5">
              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  Strict Password &amp; Email Verification Rules
                </h4>
                <p>
                  Passwords must be <strong>15 to 128 characters</strong> long, avoid personal/predictable words, and pass data-breach screening. A reachable email inbox is required during registration and password resets to retrieve 6-digit confirmation codes (6-minute expiry, 60-second resend cooldown).
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  Multi-Role Browser Testing Tip
                </h4>
                <p>
                  Standard browsers share one cookie jar across all tabs on the same domain. To test an Owner and a Student simultaneously, use two different browsers, separate Chrome/Edge Profiles (<code className="font-label text-primary">npm run profile:both</code> locally), or an Incognito window alongside your standard window.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant">
                <h4 className="font-title text-xs font-bold text-primary mb-1">
                  Account Deletion &amp; 14-Day Grace Period
                </h4>
                <p>
                  Signed-in members can request account or school deletion via the <strong>Account</strong> button in the dashboard. Private records lock immediately during the 14-day grace period before scheduled automated purge.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Quick-Jump Actions & Close */}
        <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {!isRealSession && onOpenRegister && (
              <button
                type="button"
                onClick={() => jumpTo(onOpenRegister)}
                className="px-3 py-1.5 rounded-[10px] font-label text-xs font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                Register School
              </button>
            )}
            {!isRealSession && onOpenJoin && (
              <button
                type="button"
                onClick={() => jumpTo(onOpenJoin)}
                className="px-3 py-1.5 rounded-[10px] font-label text-xs font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                Join with Code
              </button>
            )}
            {!isRealSession && onOpenLogin && (
              <button
                type="button"
                onClick={() => jumpTo(onOpenLogin)}
                className="px-3 py-1.5 rounded-[10px] font-label text-xs font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                Sign In
              </button>
            )}
            {!isRealSession && onOpenDirectory && (
              <button
                type="button"
                onClick={() => jumpTo(onOpenDirectory)}
                className="px-3 py-1.5 rounded-[10px] font-label text-xs font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                Directory
              </button>
            )}
            {onOpenFeedback && (
              <button
                type="button"
                onClick={() => jumpTo(onOpenFeedback)}
                className="px-3 py-1.5 rounded-[10px] font-label text-xs font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
              >
                Send Feedback
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="py-2 px-5 rounded-[10px] bg-primary text-primary-foreground font-label text-xs font-medium hover:bg-tertiary hover:shadow-soft transition-all duration-[600ms] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest"
          >
            Got It &amp; Close
          </button>
        </div>
      </div>
    </div>
  );
}
