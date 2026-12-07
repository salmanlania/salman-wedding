export interface SiteSettings {
  id?: string;
  is_coming_soon: boolean;
  coming_soon_title: string;
  coming_soon_message: string;
  coming_soon_date?: string | null;
  default_invitation_slug?: string;
}

export interface WeddingEvent {
  id: string;
  invitation_id: string;
  title: string;
  urdu_title?: string;
  event_date: string;
  time_details: {
    arrival?: string;
    main_ceremony?: string;
    dinner?: string;
  };
  venue_name: string;
  venue_address: string;
  maps_url?: string;
  venue_image_url?: string;
  dress_code_colors: string[];
  attire_him?: string;
  attire_her?: string;
  sort_order: number;
}

export interface Invitation {
  id: string;
  slug: string;
  groom_name: string;
  bride_name: string;
  monogram: string;
  wedding_date: string;
  parents_info: {
    groom_parents: string;
    bride_parents: string;
  };
  formal_heading: string;
  formal_subheading: string;
  urdu_blessing: string;
  closing_urdu_dua: string;
  show_urdu: boolean;
  theme_config: {
    preset: string;
    primary: string;
    accent: string;
    background: string;
    text: string;
    card_bg: string;
  };
  layout_config: {
    variant: 'classic-royal' | 'modern-editorial' | 'emerald-garden';
    show_wax_seal: boolean;
    show_countdown: boolean;
    show_calendar: boolean;
    show_events: boolean;
    show_venue: boolean;
    show_dress_code: boolean;
    show_salami: boolean;
    show_rsvp: boolean;
    section_order: string[];
  };
  hero_image_url?: string;
  closing_image_url?: string;
  bank_details: {
    enabled: boolean;
    bank_name: string;
    account_title: string;
    iban: string;
    note?: string;
  };
  whatsapp_number?: string;
  music_url?: string;
  is_published: boolean;
  wedding_events?: WeddingEvent[];
}
