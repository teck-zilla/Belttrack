import { NextResponse } from 'next/server';
import { feedbackSchema } from '@/lib/validation/schemas';
import { getFeedbackEndpoint } from '@/lib/env-validation';

const CATEGORY_LABELS: Record<'general' | 'bug' | 'feature', string> = {
  general: 'General Feedback',
  bug: 'Bug Report',
  feature: 'Feature Request'
};

function resolveValidatedEndpoint(): string | null {
  const endpoint = getFeedbackEndpoint();
  try {
    const parsed = new URL(endpoint);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    if (process.env.NODE_ENV !== 'production' && parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid or missing JSON payload in request body' },
        { status: 400 }
      );
    }

    const validated = feedbackSchema.safeParse(body);
    if (!validated.success) {
      return NextResponse.json(
        { error: validated.error.issues[0]?.message || 'Invalid feedback submission' },
        { status: 400 }
      );
    }

    const endpoint = resolveValidatedEndpoint();
    if (!endpoint) {
      return NextResponse.json(
        { error: 'Feedback service configuration is invalid.' },
        { status: 503 }
      );
    }

    const { category, email, message } = validated.data;
    const categoryLabel = CATEGORY_LABELS[category];

    const upstreamPayload: Record<string, string> = {
      category: categoryLabel,
      message,
      source: 'BeltTrack Web App',
      _subject: `[BeltTrack Feedback] ${categoryLabel}`
    };

    if (email) {
      upstreamPayload.email = email;
      upstreamPayload._replyto = email;
    }

    const upstreamResponse = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(upstreamPayload),
      cache: 'no-store'
    });

    if (!upstreamResponse.ok) {
      return NextResponse.json(
        { error: 'Unable to deliver feedback right now. Please try again later.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your feedback has been sent.'
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to deliver feedback right now. Please try again later.' },
      { status: 502 }
    );
  }
}
