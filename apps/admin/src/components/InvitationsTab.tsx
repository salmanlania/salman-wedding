import React, { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import {
  createInvitation,
  deleteInvitation,
  selectInvitation,
  updateInvitation,
} from '../store/slices/invitationsSlice';
import { uploadToImageKit } from '../store/slices/mediaSlice';
import { Invitation, LayoutConfig, ThemeConfig } from '../types';
import { Plus, Save, Trash2, Upload, ExternalLink } from 'lucide-react';

const THEME_PRESETS: Record<string, ThemeConfig> = {
  'royal-navy': {
    preset: 'royal-navy',
    primary: '#0F1E36',
    accent: '#C5A059',
    background: '#FDFBF7',
    text: '#1E293B',
    card_bg: '#FFFFFF',
  },
  'emerald-gold': {
    preset: 'emerald-gold',
    primary: '#0B3B2E',
    accent: '#D4AF37',
    background: '#F9FBF9',
    text: '#1A2E25',
    card_bg: '#FFFFFF',
  },
  'ivory-crimson': {
    preset: 'ivory-crimson',
    primary: '#6B1D2F',
    accent: '#C9A25D',
    background: '#FDF8F5',
    text: '#2D1A1E',
    card_bg: '#FFFFFF',
  },
};

const DEFAULT_LAYOUT: LayoutConfig = {
  variant: 'classic-royal',
  show_wax_seal: true,
  show_countdown: true,
  show_calendar: true,
  show_events: true,
  show_venue: true,
  show_dress_code: true,
  show_salami: true,
  show_rsvp: true,
  section_order: [
    'hero',
    'archway',
    'formal',
    'calendar',
    'events',
    'venue',
    'dress_code',
    'salami',
    'rsvp',
    'closing',
  ],
};

export function InvitationsTab() {
  const dispatch = useAppDispatch();
  const { items, selected, saving, error } = useAppSelector((s) => s.invitations);
  const { uploading } = useAppSelector((s) => s.media);

  const [form, setForm] = useState<Partial<Invitation>>({
    slug: '',
    groom_name: '',
    bride_name: '',
    monogram: 'S & A',
    wedding_date: new Date(Date.now() + 86400000 * 90).toISOString().slice(0, 16),
    parents_info: { groom_parents: '', bride_parents: '' },
    formal_heading: 'WITH THE BLESSINGS OF ALLAH',
    formal_subheading: 'And now, forever.',
    urdu_blessing: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    closing_urdu_dua: 'آپ کی آمد ہمارے لیے باعثِ مسرت ہوگی',
    show_urdu: true,
    theme_config: THEME_PRESETS['royal-navy'],
    layout_config: DEFAULT_LAYOUT,
    bank_details: {
      enabled: true,
      bank_name: '',
      account_title: '',
      iban: '',
      note: 'Your duas are our greatest gift',
    },
    whatsapp_number: '',
    music_url: '',
    is_published: true,
  });

  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    if (selected && !isNew) {
      setForm({
        ...selected,
        wedding_date: selected.wedding_date ? selected.wedding_date.slice(0, 16) : '',
      });
    }
  }, [selected, isNew]);

  const handleNew = () => {
    setIsNew(true);
    setForm({
      slug: '',
      groom_name: '',
      bride_name: '',
      monogram: '',
      wedding_date: new Date(Date.now() + 86400000 * 90).toISOString().slice(0, 16),
      parents_info: { groom_parents: '', bride_parents: '' },
      formal_heading: 'WITH THE BLESSINGS OF ALLAH',
      formal_subheading: 'And now, forever.',
      urdu_blessing: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      closing_urdu_dua: 'آپ کی آمد ہمارے لیے باعثِ مسرت ہوگی',
      show_urdu: true,
      theme_config: THEME_PRESETS['royal-navy'],
      layout_config: DEFAULT_LAYOUT,
      bank_details: {
        enabled: true,
        bank_name: '',
        account_title: '',
        iban: '',
        note: 'Your duas are our greatest gift',
      },
      whatsapp_number: '',
      music_url: '',
      is_published: true,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      wedding_date: form.wedding_date ? new Date(form.wedding_date).toISOString() : new Date().toISOString(),
    };
    if (isNew || !selected?.id) {
      const res = await dispatch(createInvitation(payload));
      if (createInvitation.fulfilled.match(res)) {
        setIsNew(false);
      }
    } else {
      await dispatch(updateInvitation({ id: selected.id, data: payload }));
    }
  };

  const handleImageUpload = async (field: 'hero_image_url' | 'closing_image_url', file?: File) => {
    if (!file) return;
    const res = await dispatch(uploadToImageKit(file));
    if (uploadToImageKit.fulfilled.match(res)) {
      setForm((prev) => ({ ...prev, [field]: res.payload }));
    }
  };

  const publicWebUrl = import.meta.env.VITE_PUBLIC_WEB_URL || 'http://localhost:3000';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar list */}
      <div className="lg:col-span-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-navy">Invitations ({items.length})</h2>
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-navy text-gold rounded-lg text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>

        <div className="space-y-2">
          {items.map((inv) => (
            <div
              key={inv.id}
              onClick={() => {
                setIsNew(false);
                dispatch(selectInvitation(inv));
              }}
              className={`p-3.5 rounded-xl border cursor-pointer transition ${
                !isNew && selected?.id === inv.id
                  ? 'border-gold bg-amber-50/40 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-navy text-sm">
                    {inv.groom_name} & {inv.bride_name}
                  </p>
                  <p className="text-xs text-slate-500">/{inv.slug}</p>
                </div>
                <a
                  href={`${publicWebUrl}/${inv.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="p-1.5 text-slate-400 hover:text-navy"
                  title="Open public invitation"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editor */}
      <div className="lg:col-span-8">
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error.message}
          </div>
        )}

        <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="text-lg font-semibold text-navy">
              {isNew ? 'Create New Invitation' : `Edit: ${form.groom_name || ''} & ${form.bride_name || ''}`}
            </h3>
            {!isNew && selected?.id && (
              <button
                type="button"
                onClick={() => dispatch(deleteInvitation(selected.id))}
                className="inline-flex items-center gap-1 text-xs text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Slug *</label>
              <input
                required
                value={form.slug || ''}
                onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                placeholder="salman-ayesha"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Monogram</label>
              <input
                value={form.monogram || ''}
                onChange={(e) => setForm({ ...form, monogram: e.target.value })}
                placeholder="S & A"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Groom Name *</label>
              <input
                required
                value={form.groom_name || ''}
                onChange={(e) => setForm({ ...form, groom_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Bride Name *</label>
              <input
                required
                value={form.bride_name || ''}
                onChange={(e) => setForm({ ...form, bride_name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Primary Wedding Date *</label>
              <input
                type="datetime-local"
                required
                value={form.wedding_date || ''}
                onChange={(e) => setForm({ ...form, wedding_date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">WhatsApp Number</label>
              <input
                value={form.whatsapp_number || ''}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                placeholder="923001234567"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Groom Parents</label>
              <input
                value={form.parents_info?.groom_parents || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    parents_info: { ...form.parents_info!, groom_parents: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Bride Parents</label>
              <input
                value={form.parents_info?.bride_parents || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    parents_info: { ...form.parents_info!, bride_parents: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          {/* Theme & Layout */}
          <div className="border-t border-slate-100 pt-4 space-y-4">
            <h4 className="text-sm font-semibold text-navy">Theme & Layout</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Theme Preset</label>
                <select
                  value={form.theme_config?.preset || 'royal-navy'}
                  onChange={(e) => {
                    const preset = THEME_PRESETS[e.target.value];
                    if (preset) setForm({ ...form, theme_config: preset });
                  }}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                >
                  <option value="royal-navy">Royal Navy & Gold</option>
                  <option value="emerald-gold">Emerald & Gold</option>
                  <option value="ivory-crimson">Ivory & Crimson</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Layout Variant</label>
                <select
                  value={form.layout_config?.variant || 'classic-royal'}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      layout_config: {
                        ...(form.layout_config || DEFAULT_LAYOUT),
                        variant: e.target.value as LayoutConfig['variant'],
                      },
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                >
                  <option value="classic-royal">Classic Royal (Wax Seal + Archway)</option>
                  <option value="modern-editorial">Modern Editorial</option>
                  <option value="emerald-garden">Emerald Garden</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {(
                [
                  ['show_wax_seal', 'Wax Seal Gate'],
                  ['show_countdown', 'Countdown'],
                  ['show_calendar', 'Calendar'],
                  ['show_events', 'Events'],
                  ['show_venue', 'Venue'],
                  ['show_dress_code', 'Dress Code'],
                  ['show_salami', 'Salami / Bank'],
                  ['show_rsvp', 'RSVP Form'],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="inline-flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.layout_config?.[key] ?? true}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        layout_config: {
                          ...(form.layout_config || DEFAULT_LAYOUT),
                          [key]: e.target.checked,
                        },
                      })
                    }
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>

          {/* Media Upload */}
          <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Hero Portrait (ImageKit)</label>
              <div className="flex items-center gap-2">
                <input
                  value={form.hero_image_url || ''}
                  onChange={(e) => setForm({ ...form, hero_image_url: e.target.value })}
                  placeholder="https://ik.imagekit.io/..."
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? '...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('hero_image_url', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Closing Banner (ImageKit)</label>
              <div className="flex items-center gap-2">
                <input
                  value={form.closing_image_url || ''}
                  onChange={(e) => setForm({ ...form, closing_image_url: e.target.value })}
                  placeholder="https://ik.imagekit.io/..."
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm"
                />
                <label className="inline-flex items-center gap-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {uploading ? '...' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload('closing_image_url', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Bank / Salami */}
          <div className="border-t border-slate-100 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Bank Name</label>
              <input
                value={form.bank_details?.bank_name || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bank_details: { ...form.bank_details!, bank_name: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">Account Title</label>
              <input
                value={form.bank_details?.account_title || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bank_details: { ...form.bank_details!, account_title: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 uppercase mb-1">IBAN</label>
              <input
                value={form.bank_details?.iban || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    bank_details: { ...form.bank_details!, iban: e.target.value },
                  })
                }
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-navy text-gold rounded-lg text-sm font-medium hover:bg-navy/90 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isNew ? 'Create Invitation' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
