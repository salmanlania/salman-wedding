import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { createEvent, deleteEvent, fetchEventsByInvitation } from '../store/slices/eventsSlice';
import { Plus, Trash2, MapPin } from 'lucide-react';

export function EventsTab() {
  const dispatch = useAppDispatch();
  const { selected } = useAppSelector((s) => s.invitations);
  const { items, saving, error } = useAppSelector((s) => s.events);

  const [title, setTitle] = useState('');
  const [urduTitle, setUrduTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [venueName, setVenueName] = useState('');
  const [venueAddress, setVenueAddress] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [arrival, setArrival] = useState('7:00 PM');
  const [dinner, setDinner] = useState('9:30 PM');

  useEffect(() => {
    if (selected?.id) {
      dispatch(fetchEventsByInvitation(selected.id));
    }
  }, [selected?.id, dispatch]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected?.id) return;
    const res = await dispatch(
      createEvent({
        invitation_id: selected.id,
        title,
        urdu_title: urduTitle,
        event_date: new Date(eventDate).toISOString(),
        venue_name: venueName,
        venue_address: venueAddress,
        maps_url: mapsUrl,
        time_details: { arrival, dinner },
        dress_code_colors: ['#C5A059', '#0F1E36', '#8B2635'],
        sort_order: items.length,
      }),
    );
    if (createEvent.fulfilled.match(res)) {
      setTitle('');
      setUrduTitle('');
      setEventDate('');
      setVenueName('');
      setVenueAddress('');
      setMapsUrl('');
    }
  };

  if (!selected) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-slate-500">
        Select or create an invitation first to manage its events.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error.message}
        </div>
      )}

      <form onSubmit={handleAdd} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-navy">
          Add Event for {selected.groom_name} & {selected.bride_name}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            required
            placeholder="Event Title (e.g. Mehndi)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
          <input
            placeholder="Urdu Title (e.g. مہندی)"
            value={urduTitle}
            onChange={(e) => setUrduTitle(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-right"
          />
          <input
            type="datetime-local"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
          <input
            required
            placeholder="Venue Name"
            value={venueName}
            onChange={(e) => setVenueName(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
          <input
            required
            placeholder="Venue Address"
            value={venueAddress}
            onChange={(e) => setVenueAddress(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
          <input
            placeholder="Google Maps URL"
            value={mapsUrl}
            onChange={(e) => setMapsUrl(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
          <input
            placeholder="Arrival Time (e.g. 7:00 PM)"
            value={arrival}
            onChange={(e) => setArrival(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
          <input
            placeholder="Dinner Time (e.g. 9:30 PM)"
            value={dinner}
            onChange={(e) => setDinner(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 bg-navy text-gold rounded-lg text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'Adding...' : 'Add Event'}
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((ev) => (
          <div key={ev.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-navy">{ev.title}</h4>
                {ev.urdu_title && <span className="text-sm text-gold font-serif">{ev.urdu_title}</span>}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {new Date(ev.event_date).toLocaleString()}
              </p>
              <p className="text-sm text-slate-700 mt-2 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-gold" /> {ev.venue_name}
              </p>
              <p className="text-xs text-slate-500">{ev.venue_address}</p>
            </div>
            <button
              type="button"
              onClick={() => dispatch(deleteEvent(ev.id))}
              className="text-red-500 hover:text-red-700 self-start p-1"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
