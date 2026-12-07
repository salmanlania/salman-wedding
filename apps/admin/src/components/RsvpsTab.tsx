import React, { useMemo, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { deleteRsvp } from '../store/slices/rsvpsSlice';
import { Download, Trash2, Users } from 'lucide-react';

export function RsvpsTab() {
  const dispatch = useAppDispatch();
  const { items, error } = useAppSelector((s) => s.rsvps);
  const [filterStatus, setFilterStatus] = useState<'all' | 'attending' | 'declined'>('all');

  const filtered = useMemo(() => {
    return items.filter((r) => {
      if (filterStatus === 'attending') return r.attending;
      if (filterStatus === 'declined') return !r.attending;
      return true;
    });
  }, [items, filterStatus]);

  const totalGuests = useMemo(
    () => items.filter((r) => r.attending).reduce((sum, r) => sum + (r.guest_count || 1), 0),
    [items],
  );

  const exportCsv = () => {
    const headers = ['Guest Name', 'Attending', 'Guest Count', 'Events', 'Message', 'Date'];
    const rows = filtered.map((r) => [
      `"${r.guest_name.replace(/"/g, '""')}"`,
      r.attending ? 'Yes' : 'No',
      r.guest_count,
      `"${(r.events_attending || []).join(', ')}"`,
      `"${(r.message || '').replace(/"/g, '""')}"`,
      new Date(r.created_at).toLocaleDateString(),
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rsvps-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error.message}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-navy text-gold">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase">Confirmed Headcount</p>
            <p className="text-2xl font-bold text-navy">{totalGuests} Guests</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'attending', 'declined'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize ${
                filterStatus === status ? 'bg-navy text-gold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {status}
            </button>
          ))}
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-medium hover:bg-emerald-700"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Count</th>
              <th className="px-4 py-3">Events</th>
              <th className="px-4 py-3">Wishes / Duas</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3 font-medium text-navy">{r.guest_name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.attending ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {r.attending ? 'Attending' : 'Declined'}
                  </span>
                </td>
                <td className="px-4 py-3">{r.guest_count}</td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {(r.events_attending || []).join(', ') || '—'}
                </td>
                <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">{r.message || '—'}</td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => dispatch(deleteRsvp(r.id))}
                    className="text-red-500 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No RSVPs found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
