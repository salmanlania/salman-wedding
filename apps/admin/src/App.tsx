import React, { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { getSocket } from './lib/socket';
import { useAppDispatch } from './store';
import { fetchSettings, setSettingsFromSocket } from './store/slices/settingsSlice';
import { fetchInvitations, upsertInvitationFromSocket } from './store/slices/invitationsSlice';
import { addRsvpFromSocket, fetchRsvps } from './store/slices/rsvpsSlice';
import { LoginPage } from './components/LoginPage';
import { InvitationsTab } from './components/InvitationsTab';
import { EventsTab } from './components/EventsTab';
import { RsvpsTab } from './components/RsvpsTab';
import { SettingsTab } from './components/SettingsTab';
import { Calendar, Heart, LogOut, Settings, Users } from 'lucide-react';

type Tab = 'invitations' | 'events' | 'rsvps' | 'settings';

export function App() {
  const dispatch = useAppDispatch();
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('invitations');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    dispatch(fetchSettings());
    dispatch(fetchInvitations());
    dispatch(fetchRsvps());

    const socket = getSocket();
    socket.on('settings:updated', (settings) => dispatch(setSettingsFromSocket(settings)));
    socket.on('invitation:updated', (inv) => dispatch(upsertInvitationFromSocket(inv)));
    socket.on('rsvp:created', (rsvp) => dispatch(addRsvpFromSocket(rsvp)));

    return () => {
      socket.off('settings:updated');
      socket.off('invitation:updated');
      socket.off('rsvp:created');
    };
  }, [session, dispatch]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        Loading...
      </div>
    );
  }

  if (!session) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-navy text-white border-b border-gold/30 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-gold/20 border border-gold text-gold flex items-center justify-center font-serif font-bold">
              S
            </span>
            <span className="font-serif text-lg tracking-wide text-gold">Shahinama Admin</span>
          </div>

          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {(
            [
              ['invitations', 'Invitations & Layout', Heart],
              ['events', 'Events & Venues', Calendar],
              ['rsvps', 'RSVPs', Users],
              ['settings', 'Site Settings', Settings],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
                activeTab === id
                  ? 'border-gold text-gold'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'invitations' && <InvitationsTab />}
        {activeTab === 'events' && <EventsTab />}
        {activeTab === 'rsvps' && <RsvpsTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </main>
    </div>
  );
}

export default App;
