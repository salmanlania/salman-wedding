import { fetchInvitationBySlug, fetchSiteSettings } from '@/lib/api';
import { ComingSoonView } from '@/components/ComingSoonView';
import { InvitationExperience } from '@/components/InvitationExperience';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const settings = await fetchSiteSettings();

  if (settings.is_coming_soon) {
    return <ComingSoonView settings={settings} />;
  }

  const slug = settings.default_invitation_slug || 'salman-ayesha';
  const invitation = await fetchInvitationBySlug(slug);

  if (!invitation) {
    return <ComingSoonView settings={settings} />;
  }

  return <InvitationExperience initialInvitation={invitation} initialSettings={settings} />;
}
