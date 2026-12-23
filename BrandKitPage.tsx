import React, { useEffect, useRef, useState } from 'react';
import { Save, Upload, X } from 'lucide-react';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';
import type { BrandKitData } from '../../lib/storage';

export const BrandKitPage: React.FC = () => {
  const { t, brandKit, updateBrandKit, markToolVisited, notify } = useApp();
  const [draft, setDraft] = useState<BrandKitData>(brandKit);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    markToolVisited('brand-kit');
  }, [markToolVisited]);

  useEffect(() => {
    setDraft(brandKit);
  }, [brandKit]);

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      notify(t('Ukuran logo maksimal 1 MB.', 'Logo must be under 1 MB.'), 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateBrandKit(draft);
    notify(t('Brand Kit disimpan di browser.', 'Brand Kit saved locally.'), 'success');
  };

  return (
    <div className="space-y-5">
      <SEOHead
        title="Brand Kit — Creator Studio AI"
        description={t('Simpan logo, warna, font, dan CTA default brand Anda secara lokal.', 'Save your brand logo, colors, typography, and default CTAs locally.')}
      />

      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Brand Kit
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t(
            'Aset identitas ini dapat langsung diterapkan di Thumbnail Studio dan diekspor bersama backup Library.',
            'Apply these brand assets directly in Thumbnail Studio and back them up via the Library.'
          )}
        </p>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">{t('Nama Brand / Channel', 'Brand / Channel Name')}</span>
              <input
                type="text"
                value={draft.brandName}
                onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
                placeholder="Contoh: Kopi Nusantara / Studio Budi"
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">Tagline</span>
              <input
                type="text"
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </label>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <label className="space-y-1">
              <span className="text-slate-500">{t('Warna Utama', 'Primary')}</span>
              <input type="color" value={draft.primaryColor} onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })} className="w-full h-10 rounded cursor-pointer" />
              <span className="font-mono text-[11px] text-slate-500">{draft.primaryColor}</span>
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">{t('Warna Sekunder', 'Secondary')}</span>
              <input type="color" value={draft.secondaryColor} onChange={(e) => setDraft({ ...draft, secondaryColor: e.target.value })} className="w-full h-10 rounded cursor-pointer" />
              <span className="font-mono text-[11px] text-slate-500">{draft.secondaryColor}</span>
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">{t('Warna Aksen', 'Accent')}</span>
              <input type="color" value={draft.accentColor} onChange={(e) => setDraft({ ...draft, accentColor: e.target.value })} className="w-full h-10 rounded cursor-pointer" />
              <span className="font-mono text-[11px] text-slate-500">{draft.accentColor}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">{t('Font Judul', 'Heading Font')}</span>
              <select value={draft.fontHeading} onChange={(e) => setDraft({ ...draft, fontHeading: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm">
                <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                <option value="DM Sans">DM Sans</option>
                <option value="Manrope">Manrope</option>
                <option value="Outfit">Outfit</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">{t('Gaya Bahasa', 'Voice & Tone')}</span>
              <input type="text" value={draft.voiceTone} onChange={(e) => setDraft({ ...draft, voiceTone: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Default Call to Action</span>
            <textarea rows={2} value={draft.defaultCta} onChange={(e) => setDraft({ ...draft, defaultCta: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
          </label>

          <label className="block space-y-1">
            <span className="font-medium text-slate-700 dark:text-slate-300">Default Hashtags</span>
            <input type="text" value={draft.defaultHashtags} onChange={(e) => setDraft({ ...draft, defaultHashtags: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
          </label>

          <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer">
            <Save className="w-4 h-4" />
            <span>{t('Simpan Brand Kit', 'Save Brand Kit')}</span>
          </button>
        </div>

        {/* Logo & Preview */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            {t('Logo Brand', 'Brand Logo')}
          </h2>
          {draft.logoDataUrl ? (
            <div className="relative rounded-lg border border-slate-200 dark:border-slate-700 p-4 flex items-center justify-center bg-slate-50 dark:bg-slate-950">
              <img src={draft.logoDataUrl} alt="Brand logo" className="max-h-28 object-contain" />
              <button
                type="button"
                onClick={() => setDraft({ ...draft, logoDataUrl: '' })}
                className="absolute top-2 right-2 p-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-slate-400">
              {t('Belum ada logo diunggah.', 'No logo uploaded yet.')}
            </div>
          )}
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t('Upload Logo (PNG/SVG/JPG)', 'Upload Logo')}</span>
          </button>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleLogo} />

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <p className="font-semibold text-slate-700 dark:text-slate-300">{t('Pratinjau Identitas', 'Identity Preview')}</p>
            <div className="rounded-lg p-4 text-white" style={{ background: `linear-gradient(135deg, ${draft.primaryColor}, ${draft.secondaryColor}, ${draft.accentColor})` }}>
              <p className="font-display font-bold text-base">{draft.brandName || 'Creator Studio AI'}</p>
              <p className="text-xs opacity-90 mt-0.5">{draft.tagline || draft.voiceTone}</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
