import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { updateSettings } from '../store/slices/settingsSlice';
import { Globe, Clock, Save } from 'lucide-react';

export function SettingsTab() {
  const dispatch = useAppDispatch();
  const { data, saving, error } = useAppSelector((s) => s.settings);

  const [isComingSoon, setIsComingSoon] = useState(false);
  const [title, setTitle] = useState('Something Timeless Is Being Crafted');
  const [message, setMessage] = useState(
    'Our digital wedding invitation is currently being prepared with love and care. Please check back soon.',
  );
  const [comingSoonDate, setComingSoonDate] = useState('');
  const [defaultSlug, setDefaultSlug] = useState('salman-ayesha');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    if (data) {
      setIsComingSoon(data.is_coming_soon);
      setTitle(data.coming_soon_title || '');
      setMessage(data.coming_soon_message || '');
      setComingSoonDate(data.coming_soon_date ? data.coming_soon_date.slice(0, 16) : '');
      setDefaultSlug(data.default_invitation_slug || '');
    }
  }, [data]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await dispatch(
      updateSettings({
        is_coming_soon: isComingSoon,
        coming_soon_title: title,
        coming_soon_message: message,
        coming_soon_date: comingSoonDate ? new Date(comingSoonDate).toISOString() : null,
        default_invitation_slug: defaultSlug,
      }),
    );
    if (updateSettings.fulfilled.match(res)) {
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    }
  };

  const handleQuickToggle = async () => {
    const nextState = !isComingSoon;
    setIsComingSoon(nextState);
    await dispatch(updateSettings({ is_coming_soon: nextState }));
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-navy flex items-center gap-2">
              {isComingSoon ? <Clock className="w-5 h-5 text-amber-600" /> : <Globe className="w-5 h-5 text-emerald-600" />}
              Site Mode: {isComingSoon ? 'Coming Soon Page' : 'Live Site'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Instantly switch the public website between the Coming Soon page and Live invitations via Socket.IO.
            </p>
          </div>
          <button
            type="button"
            onClick={handleQuickToggle}
            disabled={saving}
            className={`px-5 py-2.5 rounded-lg font-medium text-sm transition ${
              isComingSoon
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-amber-600 hover:bg-amber-700 text-white'
            }`}
          >
            {isComingSoon ? 'Switch to Live Site' : 'Enable Coming Soon'}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error.message}
        </div>
      )}

      {savedToast && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
          Settings saved and broadcast to all connected clients.
        </div>
      )}

      <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-semibold text-navy">Coming Soon & Default Route Configuration</h3>

        <div>
          <label className="block text-xs font-medium text-slate-600 uppercase mb-1">
            Default Invitation Slug (for root `/`)
          </label>
          <input
            type="text"
            value={defaultSlug}
            onChange={(e) => setDefaultSlug(e.target.value)}
            placeholder="salman-ayesha"
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 uppercase mb-1">
            Coming Soon Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 uppercase mb-1">
            Coming Soon Message
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 uppercase mb-1">
            Launch Countdown Date (Optional)
          </label>
          <input
            type="datetime-local"
            value={comingSoonDate}
            onChange={(e) => setComingSoonDate(e.target.value)}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy text-gold rounded-lg text-sm font-medium hover:bg-navy/90 disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
