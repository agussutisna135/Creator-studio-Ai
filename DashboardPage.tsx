import React, { useMemo, useState } from 'react';
import { ArrowRight, Clock, Search, Star, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdSlot } from '../components/AdSlot';
import { SEOHead } from '../components/SEOHead';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS, getToolBySlug, TOOLS, type ToolCategory } from '../lib/tools';

export const DashboardPage: React.FC = () => {
  const { t, favorites, toggleFavorite, history, recentTools, projects, publicConfig } = useApp();
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<'all' | 'favorites' | ToolCategory>('all');

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      if (activeCat === 'favorites' && !favorites.includes(tool.slug)) return false;
      if (activeCat !== 'all' && activeCat !== 'favorites' && tool.category !== activeCat) return false;
      if (!q) return true;
      return (
        tool.nameId.toLowerCase().includes(q) ||
        tool.nameEn.toLowerCase().includes(q) ||
        tool.shortId.toLowerCase().includes(q) ||
        tool.shortEn.toLowerCase().includes(q)
      );
    });
  }, [query, activeCat, favorites]);

  const favoriteTools = useMemo(
    () => favorites.map((slug) => getToolBySlug(slug)).filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [favorites]
  );

  const visitedTools = useMemo(
    () => recentTools.map((slug) => getToolBySlug(slug)).filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [recentTools]
  );

  const aiReady = Boolean(publicConfig?.ai.configured);

  return (
    <div className="space-y-8">
      <SEOHead
        title="Creator Studio AI — Free All-in-One Creator Platform"
        description={t(
          'Platform gratis untuk content creator, YouTuber, TikToker, blogger, affiliate marketer, dan UMKM.',
          'Free all-in-one platform for content creators, YouTubers, TikTokers, bloggers, affiliate marketers, and SMEs.'
        )}
      />

      {/* Focused hero workspace intro */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div>
            <p className="text-xs font-medium text-indigo-600 dark:text-cyan-400 mb-2">
              {t('Gratis tanpa langganan · 23+ alat kreator siap pakai', 'Free with no paywall · 23+ ready-to-use creator tools')}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight [text-wrap:balance]">
              {t(
                'Satu ruang kerja lengkap untuk ide, naskah, thumbnail, dan SEO konten.',
                'One complete workspace for ideas, scripts, thumbnails, and content SEO.'
              )}
            </h1>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
              {t(
                'Dirancang untuk YouTuber, TikToker, blogger, affiliate marketer, dan UMKM. Semua proyek disimpan di browser tanpa wajib login.',
                'Built for YouTubers, TikTokers, bloggers, affiliate marketers, and small businesses. Projects save locally in your browser with no sign-up required.'
              )}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              to="/tools/content-generator"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t('Mulai Buat Konten', 'Start Creating')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/tools/thumbnail-studio"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t('Buka Thumbnail Studio', 'Open Thumbnail Studio')}</span>
            </Link>
          </div>
        </div>

        {/* Compact honest workspace summary */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t('Ringkasan Ruang Kerja', 'Workspace Summary')}
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500 dark:text-slate-400">{t('Proyek tersimpan (lokal)', 'Saved projects (local)')}</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">{projects.length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500 dark:text-slate-400">{t('Alat favorit', 'Favorite tools')}</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">{favorites.length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500 dark:text-slate-400">{t('Riwayat generate', 'Generation history')}</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">{history.length}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-slate-500 dark:text-slate-400">{t('Koneksi Gemini AI', 'Gemini AI connection')}</span>
                <span className={`font-medium ${aiReady ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {aiReady ? t('Tersambung', 'Connected') : t('Mode Lokal siap', 'Local Mode ready')}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/tools/library"
            className="text-xs font-medium text-indigo-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
          >
            <span>{t('Kelola arsip & backup JSON', 'Manage library & JSON backup')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Search & Category Filter */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Cari alat (contoh: thumbnail, SEO, TikTok)...', 'Search tools (e.g. thumbnail, SEO, script)...')}
              className="w-full pl-9 pr-9 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
            {(
              [
                { id: 'all', label: t('Semua', 'All') },
                { id: 'favorites', label: t('Favorit', 'Favorites') },
                { id: 'create', label: t('Konten', 'Create') },
                { id: 'seo', label: 'SEO' },
                { id: 'media', label: t('Media', 'Media') },
                { id: 'plan', label: t('Rencana', 'Plan') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCat(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  activeCat === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Favorites strip when available */}
        {activeCat === 'all' && !query && favoriteTools.length > 0 && (
          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t('Favorit Anda', 'Your Favorites')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {favoriteTools.slice(0, 4).map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.slug}
                    to={`/tools/${tool.slug}`}
                    className="flex items-center gap-3 rounded-lg border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/50 dark:bg-indigo-950/30 px-3.5 py-2.5 hover:border-indigo-400 dark:hover:border-cyan-600 transition-colors"
                  >
                    <Icon className="w-4 h-4 text-indigo-600 dark:text-cyan-400 shrink-0" />
                    <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {t(tool.nameId, tool.nameEn)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* Tool catalog grid */}
        {filteredTools.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {activeCat === 'favorites'
                ? t('Belum ada alat favorit. Klik ikon bintang pada alat untuk menyimpannya di sini.', 'No favorite tools yet. Click the star icon on any tool to pin it here.')
                : t('Tidak ada alat yang cocok dengan pencarian Anda.', 'No tools match your search query.')}
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setActiveCat('all');
              }}
              className="mt-3 text-xs font-medium text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              {t('Tampilkan semua alat', 'Show all tools')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTools.map((tool) => {
              const Icon = tool.icon;
              const isFav = favorites.includes(tool.slug);
              return (
                <div
                  key={tool.slug}
                  className="group relative flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-indigo-400 dark:hover:border-cyan-600 transition-colors"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-indigo-600 dark:text-cyan-400 shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(tool.slug)}
                        className={`relative z-10 p-1.5 rounded-md transition-colors cursor-pointer ${
                          isFav
                            ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                            : 'text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400'
                        }`}
                        aria-label={isFav ? t('Hapus favorit', 'Remove favorite') : t('Tambah favorit', 'Add favorite')}
                      >
                        <Star className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                    <h3 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <Link to={`/tools/${tool.slug}`} className="focus:outline-none">
                        <span className="absolute inset-0" aria-hidden="true" />
                        {t(tool.nameId, tool.nameEn)}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {t(tool.shortId, tool.shortEn)}
                    </p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                    <span>
                      {t(CATEGORY_LABELS[tool.category].id, CATEGORY_LABELS[tool.category].en)}
                      {' · '}
                      {tool.usesAi ? t('AI + Lokal', 'AI + Local') : t('Lokal', 'Local')}
                    </span>
                    <span className="text-indigo-600 dark:text-cyan-400 font-medium group-hover:translate-x-0.5 transition-transform">
                      {t('Buka', 'Open')} →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <AdSlot placement="inFeed" showHousePrompt />

      {/* Recent history & visited tools */}
      {(history.length > 0 || visitedTools.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {t('Riwayat Penggunaan Terbaru', 'Recent Usage History')}
              </h2>
              <Link to="/tools/library" className="text-xs text-indigo-600 dark:text-cyan-400 hover:underline">
                {t('Lihat semua', 'View all')}
              </Link>
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                {t('Belum ada riwayat generate. Coba jalankan salah satu alat.', 'No generation history yet. Run any generator to log it here.')}
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.slice(0, 6).map((item) => {
                  const meta = getToolBySlug(item.toolSlug);
                  return (
                    <Link
                      key={item.id}
                      to={`/tools/${item.toolSlug}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-800 dark:text-slate-200 truncate">{item.topic}</p>
                        <p className="text-slate-400 dark:text-slate-500 truncate">
                          {meta ? t(meta.nameId, meta.nameEn) : item.toolSlug} · {item.platform} · {item.mode === 'ai' ? 'Gemini AI' : t('Lokal', 'Local')}
                        </p>
                      </div>
                      <span className="text-[11px] font-mono tabular-nums text-slate-400 shrink-0">
                        {new Date(item.timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
              {t('Terakhir Dibuka', 'Recently Opened')}
            </h2>
            {visitedTools.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                {t('Alat yang baru Anda buka akan muncul di sini.', 'Tools you recently open will appear here.')}
              </p>
            ) : (
              <div className="space-y-2">
                {visitedTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      className="flex items-center justify-between gap-3 py-2 px-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-cyan-700 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 text-indigo-600 dark:text-cyan-400 shrink-0" />
                        <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                          {t(tool.nameId, tool.nameEn)}
                        </span>
                      </div>
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
