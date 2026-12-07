import { Invitation, SiteSettings } from '@/types/invitation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export async function fetchSiteSettings(): Promise<SiteSettings> {
  try {
    const res = await fetch(`${API_URL}/settings`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load settings');
    return res.json();
  } catch {
    return {
      is_coming_soon: false,
      coming_soon_title: 'Something Timeless Is Being Crafted',
      coming_soon_message:
        'Our digital wedding invitation is currently being prepared with love and care. Please check back soon.',
      default_invitation_slug: 'salman-ayesha',
    };
  }
}

export async function fetchInvitationBySlug(slug: string): Promise<Invitation | null> {
  try {
    const res = await fetch(`${API_URL}/invitations/slug/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function submitRsvp(payload: {
  invitation_id: string;
  guest_name: string;
  attending: boolean;
  events_attending: string[];
  guest_count: number;
  message?: string;
}) {
  const res = await fetch(`${API_URL}/rsvps`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Failed to submit RSVP');
  }
  return res.json();
}
