'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { io } from 'socket.io-client';
import { Invitation, SiteSettings } from '@/types/invitation';
import { submitRsvp } from '@/lib/api';
import { ComingSoonView } from './ComingSoonView';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  Copy,
  MapPin,
  Music,
  VolumeX,
  Send,
  Sparkles,
} from 'lucide-react';

interface Props {
  initialInvitation: Invitation;
  initialSettings: SiteSettings;
}

export function InvitationExperience({ initialInvitation, initialSettings }: Props) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [invitation, setInvitation] = useState<Invitation>(initialInvitation);

  const [gateOpen, setGateOpen] = useState(!initialInvitation.layout_config?.show_wax_seal);
  const [muted, setMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Countdown state
  const [countdown, setCountdown] = useState({ d: 0, h: 0, m: 0, s: 0 });

  // Salami accordion
  const [salamiOpen, setSalamiOpen] = useState(false);
  const [copiedIban, setCopiedIban] = useState(false);

  // RSVP form
  const [guestName, setGuestName] = useState('');
  const [attending, setAttending] = useState(true);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSuccess, setRsvpSuccess] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);

  // Socket.IO real-time updates
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';
    const socket = io(socketUrl, { transports: ['websocket', 'polling'] });
    socket.emit('join:invitation', invitation.slug);

    socket.on('settings:updated', (nextSettings: SiteSettings) => {
      setSettings(nextSettings);
    });

    socket.on('invitation:updated', (nextInv: Invitation) => {
      if (nextInv.slug === invitation.slug) {
        setInvitation(nextInv);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [invitation.slug]);

  // Countdown ticker
  useEffect(() => {
    const target = new Date(invitation.wedding_date).getTime();
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [invitation.wedding_date]);

  const theme = invitation.theme_config || {
    primary: '#0F1E36',
    accent: '#C5A059',
    background: '#FDFBF7',
    text: '#1E293B',
    card_bg: '#FFFFFF',
  };

  const layout = invitation.layout_config || {
    variant: 'classic-royal',
    show_wax_seal: true,
    show_countdown: true,
    show_calendar: true,
    show_events: true,
    show_venue: true,
    show_dress_code: true,
    show_salami: true,
    show_rsvp: true,
  };

  const events = useMemo(
    () =>
      [...(invitation.wedding_events || [])].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
      ),
    [invitation.wedding_events],
  );

  if (settings.is_coming_soon) {
    return <ComingSoonView settings={settings} />;
  }

  const handleOpenGate = () => {
    setGateOpen(true);
    if (invitation.music_url && audioRef.current) {
      audioRef.current.play().catch(() => {});
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !muted;
    setMuted(!muted);
  };

  const downloadIcs = () => {
    const dt = new Date(invitation.wedding_date);
    const pad = (n: number) => String(n).padStart(2, '0');
    const formatIcs = (d: Date) =>
      `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(
        d.getUTCHours(),
      )}${pad(d.getUTCMinutes())}00Z`;
    const end = new Date(dt.getTime() + 4 * 3600000);
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `SUMMARY:${invitation.groom_name} & ${invitation.bride_name} Wedding`,
      `DTSTART:${formatIcs(dt)}`,
      `DTEND:${formatIcs(end)}`,
      `DESCRIPTION:${invitation.formal_heading}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${invitation.slug}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyIban = () => {
    if (!invitation.bank_details?.iban) return;
    navigator.clipboard.writeText(invitation.bank_details.iban);
    setCopiedIban(true);
    setTimeout(() => setCopiedIban(false), 2500);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      await submitRsvp({
        invitation_id: invitation.id,
        guest_name: guestName,
        attending,
        events_attending: selectedEvents,
        guest_count: guestCount,
        message,
      });
      setRsvpSuccess(true);
    } catch (err: any) {
      setRsvpError(err.message || 'Could not submit RSVP');
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const whatsappHref = invitation.whatsapp_number
    ? `https://wa.me/${invitation.whatsapp_number.replace(/\D/g, '')}?text=${encodeURIComponent(
        `Assalamu Alaikum! RSVP for ${invitation.groom_name} & ${invitation.bride_name}:\nName: ${
          guestName || 'Guest'
        }\nAttending: ${attending ? 'Inshallah, Yes' : 'Sadly, No'}\nGuests: ${guestCount}\nEvents: ${
          selectedEvents.join(', ') || 'All'
        }`,
      )}`
    : null;

  const weddingDateObj = new Date(invitation.wedding_date);

  return (
    <div
      className="min-h-screen w-full flex justify-center relative overflow-x-hidden"
      style={{ backgroundColor: theme.primary, color: theme.text }}
    >
      {invitation.music_url && <audio ref={audioRef} src={invitation.music_url} loop />}

      {/* Floating Music Toggle */}
      {gateOpen && invitation.music_url && (
        <button
          type="button"
          onClick={toggleMute}
          className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full shadow-lg flex items-center justify-center border"
          style={{ backgroundColor: theme.primary, borderColor: theme.accent, color: theme.accent }}
          aria-label="Toggle music"
        >
          {muted ? <VolumeX className="w-5 h-5" /> : <Music className="w-5 h-5" />}
        </button>
      )}

      {/* Wax-Seal Envelope Gate */}
      <AnimatePresence>
        {!gateOpen && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          >
            <motion.div
              initial={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 left-0 w-1/2 border-r"
              style={{ backgroundColor: theme.primary, borderColor: `${theme.accent}55` }}
            />
            <motion.div
              initial={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-y-0 right-0 w-1/2 border-l"
              style={{ backgroundColor: theme.primary, borderColor: `${theme.accent}55` }}
            />

            <motion.button
              type="button"
              onClick={handleOpenGate}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative z-10 flex flex-col items-center text-center px-6"
            >
              <div
                className="w-28 h-28 rounded-full flex items-center justify-center shadow-2xl border-4"
                style={{
                  background: `radial-gradient(circle at 30% 30%, #e5c687, ${theme.accent})`,
                  borderColor: `${theme.accent}88`,
                  color: theme.primary,
                }}
              >
                <span className="font-serif text-3xl font-bold tracking-wider">
                  {invitation.monogram || `${invitation.groom_name[0]} & ${invitation.bride_name[0]}`}
                </span>
              </div>
              <p className="mt-6 text-xs uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
                You Are Invited
              </p>
              <p className="mt-1 text-sm text-white/80 font-serif italic animate-pulse">
                Tap the seal to open
              </p>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Centered Luxury Card (480px on desktop, full-bleed on mobile) */}
      <main
        className="w-full max-w-[480px] min-h-screen shadow-2xl overflow-hidden"
        style={{ backgroundColor: theme.background }}
      >
        {/* 1. Archway Couple Reveal & Bismillah */}
        <section className="px-6 pt-12 pb-10 text-center">
          {invitation.show_urdu && (
            <p className="font-urdu text-xl mb-4" style={{ color: theme.accent }}>
              {invitation.urdu_blessing}
            </p>
          )}
          <p className="text-[11px] uppercase tracking-[0.28em] font-medium opacity-75">
            We Are Getting Married
          </p>

          {invitation.hero_image_url && (
            <div
              className="mt-6 mx-auto w-64 h-80 overflow-hidden border-2 shadow-lg"
              style={{
                borderRadius: layout.variant === 'modern-editorial' ? '16px' : '140px 140px 16px 16px',
                borderColor: theme.accent,
              }}
            >
              <img
                src={invitation.hero_image_url}
                alt={`${invitation.groom_name} & ${invitation.bride_name}`}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <h1
            className="font-serif text-4xl sm:text-5xl font-semibold mt-6 leading-tight"
            style={{ color: theme.primary }}
          >
            {invitation.groom_name} <span style={{ color: theme.accent }}>&amp;</span>{' '}
            {invitation.bride_name}
          </h1>
          <p className="mt-2 text-sm tracking-widest uppercase opacity-75">
            {weddingDateObj.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </section>

        {/* 2. Formal Invitation & Family Details */}
        <section
          className="mx-4 my-4 p-7 rounded-2xl text-center border shadow-sm"
          style={{ backgroundColor: theme.card_bg, borderColor: `${theme.accent}44` }}
        >
          <Sparkles className="w-5 h-5 mx-auto mb-3" style={{ color: theme.accent }} />
          <h2 className="text-xs uppercase tracking-[0.25em] font-semibold" style={{ color: theme.accent }}>
            {invitation.formal_heading}
          </h2>
          <p className="font-serif italic text-xl mt-1" style={{ color: theme.primary }}>
            {invitation.formal_subheading}
          </p>

          <div className="mt-6 space-y-3 text-sm">
            <div>
              <p className="text-[11px] uppercase tracking-wider opacity-60">Son of</p>
              <p className="font-medium">{invitation.parents_info?.groom_parents}</p>
            </div>
            <div className="text-xs opacity-40">&amp;</div>
            <div>
              <p className="text-[11px] uppercase tracking-wider opacity-60">Daughter of</p>
              <p className="font-medium">{invitation.parents_info?.bride_parents}</p>
            </div>
          </div>
        </section>

        {/* 3. Save The Date & Live Countdown */}
        {layout.show_countdown && (
          <section className="px-6 py-8 text-center">
            <p className="font-serif italic text-lg" style={{ color: theme.accent }}>
              A day that is already ours
            </p>
            <div className="grid grid-cols-4 gap-2.5 mt-5">
              {[
                ['Days', countdown.d],
                ['Hours', countdown.h],
                ['Mins', countdown.m],
                ['Secs', countdown.s],
              ].map(([label, val]) => (
                <div
                  key={String(label)}
                  className="rounded-xl py-3 border"
                  style={{ backgroundColor: theme.card_bg, borderColor: `${theme.accent}44` }}
                >
                  <div className="font-serif text-2xl font-bold" style={{ color: theme.primary }}>
                    {val}
                  </div>
                  <div className="text-[10px] uppercase tracking-widest opacity-60">{label}</div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={downloadIcs}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs uppercase tracking-widest font-medium border transition"
              style={{
                backgroundColor: theme.primary,
                color: theme.accent,
                borderColor: theme.accent,
              }}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Add to Calendar
            </button>
          </section>
        )}

        {/* 4. Multi-Event Itinerary */}
        {layout.show_events && events.length > 0 && (
          <section className="px-6 py-8 space-y-5">
            <div className="text-center">
              <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: theme.accent }}>
                The Celebrations
              </p>
              <h2 className="font-serif text-3xl font-semibold mt-1" style={{ color: theme.primary }}>
                Itinerary
              </h2>
            </div>

            <div className="space-y-4">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-5 rounded-2xl border shadow-sm"
                  style={{ backgroundColor: theme.card_bg, borderColor: `${theme.accent}44` }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-2xl font-semibold" style={{ color: theme.primary }}>
                      {ev.title}
                    </h3>
                    {invitation.show_urdu && ev.urdu_title && (
                      <span className="font-urdu text-lg" style={{ color: theme.accent }}>
                        {ev.urdu_title}
                      </span>
                    )}
                  </div>

                  <p className="text-xs uppercase tracking-wider opacity-70 mt-1">
                    {new Date(ev.event_date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>

                  <div className="mt-3 text-xs space-y-1 opacity-85">
                    {ev.time_details?.arrival && <p>Arrival: {ev.time_details.arrival}</p>}
                    {ev.time_details?.dinner && <p>Dinner: {ev.time_details.dinner}</p>}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">{ev.venue_name}</p>
                      <p className="text-xs opacity-70">{ev.venue_address}</p>
                    </div>
                    {ev.maps_url && (
                      <a
                        href={ev.maps_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium shrink-0"
                        style={{ backgroundColor: `${theme.accent}22`, color: theme.primary }}
                      >
                        <MapPin className="w-3.5 h-3.5" /> Directions
                      </a>
                    )}
                  </div>

                  {layout.show_dress_code && ev.dress_code_colors?.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] uppercase tracking-wider opacity-60">
                        Color Palette
                      </span>
                      <div className="flex items-center gap-1.5">
                        {ev.dress_code_colors.map((hex, i) => (
                          <span
                            key={i}
                            className="w-5 h-5 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 5. Digital Salami / Gift Registry */}
        {layout.show_salami && invitation.bank_details?.enabled && (
          <section className="px-6 py-6">
            <div
              className="rounded-2xl border p-5 text-center"
              style={{ backgroundColor: theme.card_bg, borderColor: `${theme.accent}44` }}
            >
              <p className="font-serif italic text-lg" style={{ color: theme.primary }}>
                {invitation.bank_details.note || 'Your duas are our greatest gift'}
              </p>
              <button
                type="button"
                onClick={() => setSalamiOpen(!salamiOpen)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-medium"
                style={{ color: theme.accent }}
              >
                View account details
                <ChevronDown className={`w-4 h-4 transition ${salamiOpen ? 'rotate-180' : ''}`} />
              </button>

              {salamiOpen && (
                <div className="mt-4 pt-4 border-t border-slate-100 text-sm space-y-2">
                  <p className="font-medium">{invitation.bank_details.bank_name}</p>
                  <p className="text-xs opacity-75">{invitation.bank_details.account_title}</p>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <code className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs">
                      {invitation.bank_details.iban}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyIban}
                      className="p-2 rounded-lg border"
                      style={{ borderColor: theme.accent, color: theme.primary }}
                    >
                      {copiedIban ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* 6. Interactive RSVP Form */}
        {layout.show_rsvp && (
          <section className="px-6 py-8">
            <div
              className="rounded-2xl border p-6 shadow-sm"
              style={{ backgroundColor: theme.card_bg, borderColor: `${theme.accent}44` }}
            >
              <div className="text-center mb-5">
                <p className="text-[11px] uppercase tracking-[0.25em]" style={{ color: theme.accent }}>
                  RSVP
                </p>
                <h2 className="font-serif text-2xl font-semibold mt-1" style={{ color: theme.primary }}>
                  A letter in return
                </h2>
              </div>

              {rsvpSuccess ? (
                <div className="text-center py-6 space-y-4">
                  <p className="font-serif text-xl text-emerald-700">JazakAllah Khair! Your RSVP is recorded.</p>
                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 text-white text-xs font-medium"
                    >
                      <Send className="w-3.5 h-3.5" /> Send RSVP on WhatsApp
                    </a>
                  )}
                </div>
              ) : (
                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  {rsvpError && (
                    <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs">{rsvpError}</div>
                  )}

                  <input
                    required
                    placeholder="Your Full Name"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAttending(true)}
                      className={`py-2.5 rounded-xl text-xs font-medium border ${
                        attending ? 'text-white' : 'bg-white text-slate-600 border-slate-200'
                      }`}
                      style={attending ? { backgroundColor: theme.primary, borderColor: theme.primary } : {}}
                    >
                      Inshallah, yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttending(false)}
                      className={`py-2.5 rounded-xl text-xs font-medium border ${
                        !attending ? 'text-white' : 'bg-white text-slate-600 border-slate-200'
                      }`}
                      style={!attending ? { backgroundColor: theme.primary, borderColor: theme.primary } : {}}
                    >
                      Sadly, no
                    </button>
                  </div>

                  {attending && events.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {events.map((ev) => {
                        const active = selectedEvents.includes(ev.title);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() =>
                              setSelectedEvents((prev) =>
                                active ? prev.filter((t) => t !== ev.title) : [...prev, ev.title],
                              )
                            }
                            className={`px-3 py-1.5 rounded-full text-xs border ${
                              active ? 'text-white' : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                            style={active ? { backgroundColor: theme.accent, borderColor: theme.accent } : {}}
                          >
                            {ev.title}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {attending && (
                    <div className="flex items-center justify-between px-3.5 py-2 rounded-xl border border-slate-200">
                      <span className="text-xs text-slate-600">Number of Guests</span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                          className="w-7 h-7 rounded-full bg-slate-100 text-sm font-bold"
                        >
                          -
                        </button>
                        <span className="text-sm font-semibold">{guestCount}</span>
                        <button
                          type="button"
                          onClick={() => setGuestCount(guestCount + 1)}
                          className="w-7 h-7 rounded-full bg-slate-100 text-sm font-bold"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}

                  <textarea
                    rows={3}
                    placeholder="Wishes and duas..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />

                  <button
                    type="submit"
                    disabled={rsvpSubmitting}
                    className="w-full py-3 rounded-xl text-xs uppercase tracking-widest font-semibold transition"
                    style={{ backgroundColor: theme.primary, color: theme.accent }}
                  >
                    {rsvpSubmitting ? 'Sending...' : 'Confirm RSVP'}
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* 7. Closing Banner & Urdu Dua */}
        <footer className="relative mt-6 text-center text-white overflow-hidden" style={{ backgroundColor: theme.primary }}>
          {invitation.closing_image_url && (
            <img
              src={invitation.closing_image_url}
              alt="Closing"
              className="w-full h-56 object-cover opacity-40"
            />
          )}
          <div className="p-8 space-y-3">
            <p className="font-serif italic text-xl" style={{ color: theme.accent }}>
              The best stories are celebrated together
            </p>
            {invitation.show_urdu && (
              <p className="font-urdu text-lg text-white/90">{invitation.closing_urdu_dua}</p>
            )}
            <p className="text-[10px] uppercase tracking-[0.25em] text-white/50 pt-4">
              Crafted with Shahinama
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
