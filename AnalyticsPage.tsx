import React, { useEffect, useState } from 'react';
import { AdSlot } from '../../components/AdSlot';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';

export const AnalyticsPage: React.FC = () => {
  const { t, markToolVisited } = useApp();

  // Real user-input calculators only (no fabricated channel stats)
  const [impressions, setImpressions] = useState(10000);
  const [clicks, setClicks] = useState(520);

  const [views, setViews] = useState(5000);
  const [likes, setLikes] = useState(280);
  const [comments, setComments] = useState(42);
  const [shares, setShares] = useState(35);
  const [saves, setSaves] = useState(60);

  const [estViews, setEstViews] = useState(25000);
  const [rpm, setRpm] = useState(12000);

  useEffect(() => {
    markToolVisited('analytics');
  }, [markToolVisited]);

  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const totalEngagements = likes + comments + shares + saves;
  const er = views > 0 ? (totalEngagements / views) * 100 : 0;
  const estRevenue = (estViews / 1000) * rpm;

  const ctrFeedback =
    ctr >= 8
      ? t('Sangat baik — judul & thumbnail relevan kuat dengan impresi.', 'Strong — title and thumbnail align tightly with impressions.')
      : ctr >= 4
      ? t('Sehat — layak diuji variasi thumbnail untuk optimasi lanjut.', 'Healthy — test a thumbnail variation to optimize further.')
      : t('Perlu dievaluasi — coba perjelas nilai utama pada judul & 3 kata di thumbnail.', 'Review needed — sharpen the promise in your title and thumbnail.');

  const erFeedback =
    er >= 6
      ? t('Interaksi tinggi — pola konten ini layak dijadikan seri rutin.', 'High engagement — consider turning this format into a series.')
      : er >= 2.5
      ? t('Wajar — tambahkan pertanyaan spesifik di akhir untuk memicu komentar.', 'Solid — add a specific question to invite more comments.')
      : t('Rendah — periksa kembali hook pembuka dan kesesuaian target audiens.', 'Low — revisit the opening hook and audience fit.');

  const maxMetric = Math.max(likes, comments, shares, saves, 1);

  return (
    <div className="space-y-6">
      <SEOHead
        title="Analytics Calculator — Creator Studio AI"
        description={t('Kalkulator CTR, engagement rate, dan estimasi pendapatan berbasis input nyata Anda.', 'Accurate CTR, engagement rate, and RPM calculators from your own input numbers.')}
      />

      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Analytics Calculator
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t(
            'Hitung metrik performa berdasarkan data nyata dari dashboard YouTube/TikTok/Instagram Anda.',
            'Calculate performance metrics directly from your real YouTube, TikTok, or Instagram figures.'
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* CTR Calculator */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Click-Through Rate (CTR)
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-500">{t('Impresi / Tayangan', 'Impressions')}</span>
              <input
                type="number"
                min={0}
                value={impressions}
                onChange={(e) => setImpressions(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">{t('Klik', 'Clicks')}</span>
              <input
                type="number"
                min={0}
                value={clicks}
                onChange={(e) => setClicks(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums"
              />
            </label>
          </div>
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className="font-mono text-3xl font-bold tabular-nums text-indigo-600 dark:text-cyan-400">
              {ctr.toFixed(2)}%
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{ctrFeedback}</p>
          </div>
        </section>

        {/* RPM Simulator */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {t('Simulasi Pendapatan (RPM)', 'Revenue Simulator (RPM)')}
          </h2>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-500">{t('Total Views', 'Total Views')}</span>
              <input
                type="number"
                min={0}
                value={estViews}
                onChange={(e) => setEstViews(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">{t('RPM per 1.000 views (Rp)', 'RPM per 1,000 views (IDR)')}</span>
              <input
                type="number"
                min={0}
                value={rpm}
                onChange={(e) => setRpm(Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums"
              />
            </label>
          </div>
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <p className="font-mono text-3xl font-bold tabular-nums text-indigo-600 dark:text-cyan-400">
              {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(estRevenue)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {t('Rumus: (Views ÷ 1.000) × RPM. Hanya simulasi berdasarkan angka yang Anda isi.', 'Formula: (Views ÷ 1,000) × RPM. Simulation based solely on your entered inputs.')}
            </p>
          </div>
        </section>
      </div>

      {/* Engagement Rate */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Engagement Rate (ER)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-slate-500">Views / Reach</span>
            <input type="number" min={0} value={views} onChange={(e) => setViews(Math.max(0, Number(e.target.value)))} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500">Likes</span>
            <input type="number" min={0} value={likes} onChange={(e) => setLikes(Math.max(0, Number(e.target.value)))} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500">{t('Komentar', 'Comments')}</span>
            <input type="number" min={0} value={comments} onChange={(e) => setComments(Math.max(0, Number(e.target.value)))} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500">Shares</span>
            <input type="number" min={0} value={shares} onChange={(e) => setShares(Math.max(0, Number(e.target.value)))} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
          </label>
          <label className="space-y-1">
            <span className="text-slate-500">Saves</span>
            <input type="number" min={0} value={saves} onChange={(e) => setSaves(Math.max(0, Number(e.target.value)))} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 pt-3 border-t border-slate-100 dark:border-slate-800 items-center">
          <div className="md:col-span-5">
            <p className="font-mono text-3xl font-bold tabular-nums text-indigo-600 dark:text-cyan-400">
              {er.toFixed(2)}%
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
              {totalEngagements.toLocaleString()} {t('total interaksi', 'total engagements')}
            </p>
            <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{erFeedback}</p>
          </div>

          <div className="md:col-span-7 space-y-2 text-xs">
            {[
              { label: 'Likes', value: likes, color: 'bg-indigo-600' },
              { label: t('Komentar', 'Comments'), value: comments, color: 'bg-blue-600' },
              { label: 'Shares', value: shares, color: 'bg-cyan-600' },
              { label: 'Saves', value: saves, color: 'bg-slate-500' },
            ].map((bar) => (
              <div key={bar.label} className="flex items-center gap-3">
                <span className="w-20 text-slate-500 shrink-0">{bar.label}</span>
                <div className="flex-1 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${Math.round((bar.value / maxMetric) * 100)}%` }} />
                </div>
                <span className="w-12 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{bar.value}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AdSlot placement="toolBottom" />
    </div>
  );
};
