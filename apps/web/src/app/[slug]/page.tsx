import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { fetchInvitationBySlug, fetchSiteSettings } from '@/lib/api';
import { ComingSoonView } from '@/components/ComingSoonView';
import { InvitationExperience } from '@/components/InvitationExperience';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const invitation = await fetchInvitationBySlug(params.slug);
  if (!invitation) {
    return { title: 'Wedding Invitation' };
  }
  return {
    title: `${invitation.groom_name} & ${invitation.bride_name} — Wedding Invitation`,
    description: `${invitation.formal_heading} — ${invitation.formal_subheading}`,
    openGraph: {
      title: `${invitation.groom_name} & ${invitation.bride_name}`,
      description: invitation.formal_subheading,
      images: invitation.hero_image_url ? [invitation.hero_image_url] : [],
    },
  };
}

export default async function InvitationSlugPage({ params }: { params: { slug: string } }) {
  const [settings, invitation] = await Promise.all([
    fetchSiteSettings(),
    fetchInvitationBySlug(params.slug),
  ]);

  if (settings.is_coming_soon) {
    return <ComingSoonView settings={settings} />;
  }

  if (!invitation) {
    notFound();
  }

  return <InvitationExperience initialInvitation={invitation} initialSettings={settings} />;
}
