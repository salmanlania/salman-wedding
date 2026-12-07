-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Site Settings (Coming Soon / Live Site toggle & global defaults)
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  is_coming_soon BOOLEAN NOT NULL DEFAULT false,
  coming_soon_title TEXT NOT NULL DEFAULT 'Something Timeless Is Being Crafted',
  coming_soon_message TEXT NOT NULL DEFAULT 'Our digital wedding invitation is currently being prepared with love and care. Please check back soon.',
  coming_soon_date TIMESTAMPTZ,
  default_invitation_slug TEXT DEFAULT 'salman-ayesha',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert default site settings row if none exists
INSERT INTO site_settings (is_coming_soon, coming_soon_title, coming_soon_message, default_invitation_slug)
SELECT false, 'Something Timeless Is Being Crafted', 'Our digital wedding invitation is currently being prepared with love and care. Please check back soon.', 'salman-ayesha'
WHERE NOT EXISTS (SELECT 1 FROM site_settings);

-- 2. Invitations (Multi-tenant dynamic wedding invitations)
CREATE TABLE IF NOT EXISTS invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  groom_name TEXT NOT NULL,
  bride_name TEXT NOT NULL,
  monogram TEXT NOT NULL DEFAULT 'S & A',
  wedding_date TIMESTAMPTZ NOT NULL,
  parents_info JSONB NOT NULL DEFAULT '{
    "groom_parents": "Mr. & Mrs. Tariq Mahmood",
    "bride_parents": "Mr. & Mrs. Khalid Rahman"
  }'::jsonb,
  formal_heading TEXT NOT NULL DEFAULT 'WITH THE BLESSINGS OF ALLAH',
  formal_subheading TEXT NOT NULL DEFAULT 'And now, forever.',
  urdu_blessing TEXT NOT NULL DEFAULT 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  closing_urdu_dua TEXT NOT NULL DEFAULT 'آپ کی آمد ہمارے لیے باعثِ مسرت ہوگی',
  show_urdu BOOLEAN NOT NULL DEFAULT true,
  theme_config JSONB NOT NULL DEFAULT '{
    "preset": "royal-navy",
    "primary": "#0F1E36",
    "accent": "#C5A059",
    "background": "#FDFBF7",
    "text": "#1E293B",
    "card_bg": "#FFFFFF"
  }'::jsonb,
  layout_config JSONB NOT NULL DEFAULT '{
    "variant": "classic-royal",
    "show_wax_seal": true,
    "show_countdown": true,
    "show_calendar": true,
    "show_events": true,
    "show_venue": true,
    "show_dress_code": true,
    "show_salami": true,
    "show_rsvp": true,
    "section_order": ["hero", "archway", "formal", "calendar", "events", "venue", "dress_code", "salami", "rsvp", "closing"]
  }'::jsonb,
  hero_image_url TEXT,
  closing_image_url TEXT,
  bank_details JSONB NOT NULL DEFAULT '{
    "enabled": true,
    "bank_name": "Meezan Bank",
    "account_title": "Salman & Ayesha",
    "iban": "PK00MEZN0000000000000000",
    "note": "Your duas are our greatest gift"
  }'::jsonb,
  whatsapp_number TEXT,
  music_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Wedding Events (Mehndi, Baraat, Walima, etc.)
CREATE TABLE IF NOT EXISTS wedding_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  urdu_title TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  time_details JSONB NOT NULL DEFAULT '{
    "arrival": "7:00 PM",
    "main_ceremony": "8:30 PM",
    "dinner": "9:30 PM"
  }'::jsonb,
  venue_name TEXT NOT NULL,
  venue_address TEXT NOT NULL,
  maps_url TEXT,
  venue_image_url TEXT,
  dress_code_colors JSONB NOT NULL DEFAULT '["#C5A059", "#0F1E36", "#8B2635"]'::jsonb,
  attire_him TEXT DEFAULT 'Sherwani, Prince Coat, or Waistcoat',
  attire_her TEXT DEFAULT 'Lehenga, Gharara, or Formal Wear',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. RSVPs
CREATE TABLE IF NOT EXISTS rsvps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invitation_id UUID NOT NULL REFERENCES invitations(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  attending BOOLEAN NOT NULL DEFAULT true,
  events_attending JSONB NOT NULL DEFAULT '[]'::jsonb,
  guest_count INTEGER NOT NULL DEFAULT 1,
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_invitations_slug ON invitations(slug);
CREATE INDEX IF NOT EXISTS idx_wedding_events_invitation_id ON wedding_events(invitation_id);
CREATE INDEX IF NOT EXISTS idx_rsvps_invitation_id ON rsvps(invitation_id);

-- Enable Row Level Security (RLS)
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE wedding_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;

-- Public Read Policies
CREATE POLICY "Public can read site_settings" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Public can read published invitations" ON invitations FOR SELECT USING (is_published = true);
CREATE POLICY "Public can read wedding_events" ON wedding_events FOR SELECT USING (true);

-- Public Insert Policy for RSVPs
CREATE POLICY "Public can submit rsvps" ON rsvps FOR INSERT WITH CHECK (true);

-- Authenticated Admin Full Access Policies
CREATE POLICY "Admins can manage site_settings" ON site_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage invitations" ON invitations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage wedding_events" ON wedding_events FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admins can manage rsvps" ON rsvps FOR ALL TO authenticated USING (true) WITH CHECK (true);
