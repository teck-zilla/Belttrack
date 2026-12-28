'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { useAccessibleModal } from './use-accessible-modal';
import { feedbackSchema } from '@/lib/validation/schemas';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FeedbackModal({ isOpen, onClose }: FeedbackModalProps) {
  const { user, isRealSession } = useAuth();
  const [category, setCategory] = useState<'general' | 'bug' | 'feature'>('general');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  const handleClose = () => {
    setFeedbackStatus(null);
    setMessage('');
    setCategory('general');
    onClose();
  };

  const modalRef = useAccessibleModal(isOpen, handleClose, '#btn-open-feedback');

  useEffect(() => {
    if (!isOpen) return;
    if (isRealSession && user?.email) {
      setEmail((prev) => prev || user.email);
    }
  }, [isOpen, isRealSession, user?.email]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackStatus(null);

    const parsed = feedbackSchema.safeParse({
      category,
      email: email.trim(),
      message
    });

    if (!parsed.success) {
      setFeedbackStatus({
        type: 'error',
        message: parsed.error.issues[0]?.message || 'Please check your feedback message.'
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data)
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        setFeedbackStatus({
          type: 'error',
          message: data.error || 'Unable to send feedback right now. Please try again.'
        });
        return;
      }

      setFeedbackStatus({
        type: 'success',
        message: data.message || 'Thank you! Your feedback has been sent.'
      });
      setMessage('');
      setCategory('general');
    } catch {
      setFeedbackStatus({
        type: 'error',
        message: 'Network error sending feedback. Please check your connection.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="title-feedback-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface bg-opacity-60 backdrop-blur-sm"
    >
      <div
        ref={modalRef}
        className="w-full max-w-md p-5 sm:p-6 rounded-xl bg-surface-container-lowest border border-outline-variant shadow-hard-2 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between pb-3 border-b border-outline-variant mb-4">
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
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div>
              <span className="font-label text-xs font-bold text-tertiary uppercase tracking-wider block">
                Product Feedback
              </span>
              <h3 id="title-feedback-modal" className="font-headline text-xl font-bold text-primary">
                Share Feedback
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-surface-on-variant hover:text-surface-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary rounded p-1 cursor-pointer"
            aria-label="Close feedback modal"
          >
            ✕
          </button>
        </div>

        {feedbackStatus && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-4 p-3 rounded-lg font-body text-xs ${
              feedbackStatus.type === 'error'
                ? 'bg-error-container text-error-on-container'
                : 'bg-tertiary-container text-tertiary-on-container'
            }`}
          >
            {feedbackStatus.message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="font-body text-xs text-surface-on-variant leading-relaxed">
            Report an issue, suggest a workflow improvement, or share general feedback with the BeltTrack team.
          </p>

          <div>
            <label
              htmlFor="feedback-category"
              className="font-title text-xs font-semibold text-surface-foreground block mb-1"
            >
              Topic
            </label>
            <select
              id="feedback-category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value as 'general' | 'bug' | 'feature')}
              className="w-full px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant font-body text-sm text-surface-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest"
            >
              <option value="general">General Feedback</option>
              <option value="bug">Bug Report</option>
              <option value="feature">Feature Request</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="feedback-email"
              className="font-title text-xs font-semibold text-surface-foreground block mb-1"
            >
              Reply Email <span className="font-body font-normal text-surface-on-variant">(optional)</span>
            </label>
            <input
              id="feedback-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="coach@dojo.org"
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant font-body text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="feedback-message"
                className="font-title text-xs font-semibold text-surface-foreground block"
              >
                Message <span aria-hidden="true" className="text-tertiary font-bold">*</span>
                <span className="sr-only">(required, at least 10 characters)</span>
              </label>
              <span className="font-label text-[10px] text-surface-on-variant">
                {message.trim().length}/2000
              </span>
            </div>
            <textarea
              id="feedback-message"
              name="message"
              rows={4}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what worked well or what we should improve..."
              required
              aria-required="true"
              className="w-full px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant font-body text-sm resize-y focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest"
            />
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleClose}
              className="flex-1 py-2.5 rounded-[10px] font-label text-xs font-medium bg-surface-container text-surface-foreground border border-outline-variant hover:bg-surface-container-high transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-[10px] font-label text-xs font-bold uppercase tracking-wider bg-primary text-primary-foreground hover:bg-tertiary hover:shadow-soft-2 transition-all disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-container-lowest"
            >
              {isSubmitting ? 'Sending...' : 'Send Feedback'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
