import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useApp } from '../context/AppContext';
import { formatIdr } from '../lib/tools';

export const AdvertisePage: React.FC = () => {
  const { t, publicConfig, notify } = useApp();
  const packages = publicConfig?.adPackages || [];

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [packageId, setPackageId] = useState('');
  const [budget, setBudget] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/public/ad-inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          company,
          email,
          packageId: packageId || packages[0]?.id || '',
          budget,
          targetUrl,
          message,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || t('Gagal mengirim permintaan.', 'Failed to submit inquiry.'));
      } else {
        setSubmitted(true);
        notify(t('Permintaan iklan terkirim ke admin.', 'Advertising request sent.'), 'success');
      }
    } catch {
      setError(t('Koneksi bermasalah. Coba beberapa saat lagi.', 'Network error. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <SEOHead
        title="Advertise With Us — Creator Studio AI"
        description={t(
          'Pasang iklan banner langsung di Creator Studio AI untuk menjangkau YouTuber, TikToker, blogger, dan UMKM.',
          'Book direct sponsor banners on Creator Studio AI to reach YouTubers, TikTokers, bloggers, and SMEs.'
        )}
      />

      <div className="max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {t('Pasang Iklan Bersama Kami', 'Advertise With Us')}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t(
            'Seluruh fitur Creator Studio AI gratis tanpa langganan bagi kreator. Operasional platform didukung oleh Google AdSense dan penayangan iklan banner langsung yang tertata rapi, tidak menutupi tombol, dan tidak mengganggu kenyamanan pengguna.',
            'Every tool on Creator Studio AI is free without paywalls. Operations are funded through Google AdSense and clean, non-intrusive direct sponsor placements.'
          )}
        </p>
      </div>

      {/* Packages */}
      {packages.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            {t('Paket Pemasangan Iklan Langsung', 'Direct Sponsorship Packages')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5"
              >
                <div>
                  <p className="text-xs text-indigo-600 dark:text-cyan-400 font-medium capitalize">
                    {pkg.placement} · {pkg.durationDays} {t('hari', 'days')}
                  </p>
                  <h3 className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatIdr(pkg.priceIdr)}
                  </p>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t(pkg.descriptionId, pkg.descriptionEn)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPackageId(pkg.id);
                    document.getElementById('ad-inquiry-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-4 w-full py-2 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-700 dark:text-cyan-300 text-xs font-medium hover:bg-indigo-100 dark:hover:bg-indigo-950/70 transition-colors cursor-pointer"
                >
                  {t('Pilih Paket', 'Select Package')}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Inquiry Form */}
      <section id="ad-inquiry-form" className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 max-w-2xl">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mb-1">
          {t('Formulir Permintaan Pemasangan Iklan', 'Ad Placement Request Form')}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
          {t(
            'Data akan masuk langsung ke Admin Dashboard untuk ditinjau dan dikonfirmasi jadwal tayangnya.',
            'Submissions go directly to the Admin Dashboard for scheduling and review.'
          )}
        </p>

        {submitted ? (
          <div className="flex items-start gap-3 rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-4 text-sm text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{t('Permintaan berhasil dikirim!', 'Request submitted!')}</p>
              <p className="text-xs mt-1">
                {t('Tim pengelola akan menghubungi Anda melalui email yang tercantum.', 'Our team will follow up via the email address provided.')}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">{t('Nama Lengkap', 'Full Name')} *</span>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">{t('Brand / Perusahaan', 'Brand / Company')}</span>
                <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">Email *</span>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">{t('Paket Diminati', 'Preferred Package')}</span>
                <select value={packageId} onChange={(e) => setPackageId(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm">
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatIdr(p.priceIdr)}
                    </option>
                  ))}
                  <option value="custom">{t('Paket Kustom', 'Custom Campaign')}</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">{t('Tautan Tujuan (URL)', 'Landing URL')}</span>
                <input type="url" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="https://..." className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
              </label>
              <label className="space-y-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">{t('Estimasi Anggaran', 'Budget Range')}</span>
                <input type="text" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Rp 500.000 – Rp 2.000.000" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">{t('Detail Campaign & Jadwal', 'Campaign Details & Dates')}</span>
              <textarea rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm" />
            </label>

            {error && <p className="text-rose-600 dark:text-rose-400">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{t('Kirim Permintaan Iklan', 'Submit Inquiry')}</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
};
