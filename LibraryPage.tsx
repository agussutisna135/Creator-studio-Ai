import React, { useEffect, useRef, useState } from 'react';
import { Copy, Download, Star, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';
import { copyToClipboard, downloadTextFile } from '../../lib/api';
import { createFullBackup, restoreFullBackup, type ExportBackup } from '../../lib/storage';
import { getToolBySlug } from '../../lib/tools';

export const LibraryPage: React.FC = () => {
  const { t, projects, removeProject, refreshProjects, history, favorites, toggleFavorite, markToolVisited, notify } = useApp();
  const [tab, setTab] = useState<'projects' | 'history' | 'favorites'>('projects');
  const restoreRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    markToolVisited('library');
    refreshProjects();
  }, [markToolVisited, refreshProjects]);

  const handleBackup = async () => {
    const data = await createFullBackup();
    const stamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(`creator-studio-backup-${stamp}.json`, JSON.stringify(data, null, 2), 'application/json');
    notify(t('File backup JSON berhasil diunduh.', 'JSON backup downloaded.'), 'success');
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ExportBackup;
        await restoreFullBackup(parsed);
        await refreshProjects();
        notify(t('Data backup berhasil dipulihkan.', 'Backup restored successfully.'), 'success');
      } catch {
        notify(t('Format file backup tidak valid.', 'Invalid backup JSON file.'), 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      <SEOHead
        title="Content Library — Creator Studio AI"
        description={t('Arsip proyek, riwayat penggunaan, favorit, serta backup dan restore JSON lokal.', 'Manage saved projects, usage history, favorites, and local JSON backup/restore.')}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Content Library
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t('Seluruh arsip tersimpan secara lokal di perangkat ini tanpa akun.', 'All items are saved locally on this device with no account required.')}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleBackup}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Backup JSON</span>
          </button>
          <button
            type="button"
            onClick={() => restoreRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Restore</span>
          </button>
          <input ref={restoreRef} type="file" accept="application/json" className="hidden" onChange={handleRestore} />
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        {(
          [
            { id: 'projects', label: `${t('Proyek', 'Projects')} (${projects.length})` },
            { id: 'history', label: `${t('Riwayat', 'History')} (${history.length})` },
            { id: 'favorites', label: `${t('Favorit', 'Favorites')} (${favorites.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
              tab === item.id ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'projects' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          {projects.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">
              {t('Belum ada proyek tersimpan. Klik tombol "Simpan" pada hasil generator atau Thumbnail Studio.', 'No saved projects yet. Click "Save" inside any generator or Thumbnail Studio.')}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {projects.map((p) => {
                const meta = getToolBySlug(p.toolSlug);
                return (
                  <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{p.title}</p>
                      <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                        {meta ? t(meta.nameId, meta.nameEn) : p.toolSlug} · {p.platform} · {p.mode === 'ai' ? 'Gemini AI' : t('Lokal', 'Local')} ·{' '}
                        <span className="font-mono tabular-nums">{new Date(p.updatedAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={async () => {
                          await copyToClipboard(JSON.stringify(p.payload, null, 2));
                          notify(t('Data proyek disalin.', 'Project JSON copied.'), 'success');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeProject(p.id)}
                        className="p-1.5 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        aria-label="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          {history.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">{t('Belum ada riwayat penggunaan.', 'No usage history yet.')}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {history.map((h) => {
                const meta = getToolBySlug(h.toolSlug);
                return (
                  <Link key={h.id} to={`/tools/${h.toolSlug}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{h.topic}</p>
                      <p className="text-slate-500">{meta ? t(meta.nameId, meta.nameEn) : h.toolSlug} · {h.platform} · {h.mode === 'ai' ? 'Gemini AI' : t('Lokal', 'Local')}</p>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">{new Date(h.timestamp).toLocaleDateString()}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'favorites' && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          {favorites.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">{t('Belum ada alat favorit.', 'No favorite tools yet.')}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {favorites.map((slug) => {
                const meta = getToolBySlug(slug);
                if (!meta) return null;
                return (
                  <div key={slug} className="flex items-center justify-between gap-3 py-2.5">
                    <Link to={`/tools/${slug}`} className="font-medium text-indigo-600 dark:text-cyan-400 hover:underline">
                      {t(meta.nameId, meta.nameEn)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(slug)}
                      className="inline-flex items-center gap-1 text-amber-500 cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5" fill="currentColor" />
                      <span>{t('Hapus', 'Remove')}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
