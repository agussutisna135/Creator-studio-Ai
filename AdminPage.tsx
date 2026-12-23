import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Shield,
  Trash2,
  Upload,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useApp } from '../context/AppContext';
import { formatIdr, TOOLS } from '../lib/tools';

interface AdminDashboardData {
  summary: {
    directRevenue: number;
    totalImpressions: number;
    totalClicks: number;
    activeCampaigns: number;
    newInquiries: number;
  };
  siteSettings: {
    siteName: string;
    taglineId: string;
    taglineEn: string;
    defaultLanguage: 'id' | 'en';
    contactEmail: string;
    canonicalUrl: string;
    socialYoutube: string;
    socialInstagram: string;
    socialTiktok: string;
    maintenanceNote: string;
  };
  aiConfig: {
    model: 'gemini-helium' | 'gemini-3.5-flash-lite';
    enableLocalFallback: boolean;
    defaultStyle: string;
    customSystemNote: string;
  };
  aiConfigured: boolean;
  adsense: {
    enabled: boolean;
    publisherId: string;
    adsTxt: string;
    slots: {
      header: string;
      sidebar: string;
      toolBottom: string;
      inFeed: string;
      footer: string;
    };
  };
  directAds: Array<{
    id: string;
    advertiser: string;
    title: string;
    imageUrl: string;
    targetUrl: string;
    placement: 'header' | 'sidebar' | 'toolBottom' | 'inFeed' | 'footer';
    startDate: string;
    endDate: string;
    status: 'active' | 'paused' | 'scheduled' | 'ended';
    priceIdr: number;
    impressions: number;
    clicks: number;
    createdAt: string;
  }>;
  adPackages: Array<{
    id: string;
    name: string;
    placement: string;
    durationDays: number;
    priceIdr: number;
    descriptionId: string;
    descriptionEn: string;
    active: boolean;
  }>;
  adInquiries: Array<{
    id: string;
    name: string;
    company: string;
    email: string;
    packageId: string;
    budget: string;
    targetUrl: string;
    message: string;
    status: 'new' | 'reviewed' | 'approved' | 'rejected';
    createdAt: string;
  }>;
  templates: Array<{
    id: string;
    title: string;
    toolSlug: string;
    platform: string;
    niche: string;
    language: 'id' | 'en';
    content: string;
    createdAt: string;
  }>;
  stats: {
    totalPageViews: number;
    toolUsage: Record<string, number>;
    aiCalls: number;
    localFallbackCalls: number;
    lastUpdated: string;
  };
}

type AdminTab = 'overview' | 'directAds' | 'adsense' | 'inquiries' | 'packages' | 'templates' | 'settings';

export const AdminPage: React.FC = () => {
  const { t, adminToken, setAdminToken, refreshPublicConfig, notify } = useApp();
  const [setupRequired, setSetupRequired] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(false);

  const bannerInputRef = useRef<HTMLInputElement | null>(null);

  // Forms
  const [newAd, setNewAd] = useState({
    advertiser: '',
    title: '',
    imageUrl: '',
    targetUrl: 'https://',
    placement: 'header' as 'header' | 'sidebar' | 'toolBottom' | 'inFeed' | 'footer',
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
    status: 'active' as 'active' | 'paused' | 'scheduled' | 'ended',
    priceIdr: 500000,
  });

  const [newPkg, setNewPkg] = useState({
    name: '',
    placement: 'header',
    durationDays: 30,
    priceIdr: 750000,
    descriptionId: '',
    descriptionEn: '',
  });

  const [newTpl, setNewTpl] = useState({
    title: '',
    toolSlug: 'script-writer',
    platform: 'YouTube',
    niche: 'Umum',
    language: 'id' as 'id' | 'en',
    content: '',
  });

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    }),
    [adminToken]
  );

  const fetchStatus = useCallback(async () => {
    const res = await fetch('/api/admin/status');
    const json = await res.json();
    setSetupRequired(Boolean(json.setupRequired));
  }, []);

  const loadDashboard = useCallback(async () => {
    if (!adminToken) return;
    setLoading(true);
    const res = await fetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${adminToken}` } });
    if (res.status === 401) {
      setAdminToken('');
      setData(null);
      setLoading(false);
      return;
    }
    const json = await res.json();
    if (json.ok) setData(json);
    setLoading(false);
  }, [adminToken, setAdminToken]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    if (adminToken) loadDashboard();
  }, [adminToken, loadDashboard]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (setupRequired && password !== confirmPassword) {
      setAuthError(t('Konfirmasi password tidak cocok.', 'Passwords do not match.'));
      return;
    }
    const endpoint = setupRequired ? '/api/admin/setup' : '/api/admin/login';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      setAuthError(json.error || t('Autentikasi gagal.', 'Authentication failed.'));
      return;
    }
    setAdminToken(json.token);
    setPassword('');
    setConfirmPassword('');
    setSetupRequired(false);
    notify(t('Login admin berhasil.', 'Signed in as admin.'), 'success');
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', headers: { Authorization: `Bearer ${adminToken}` } });
    setAdminToken('');
    setData(null);
  };

  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await fetch('/api/admin/upload-banner', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ dataUrl: reader.result }),
      });
      const json = await res.json();
      if (json.ok) {
        setNewAd((prev) => ({ ...prev, imageUrl: json.imageUrl }));
        notify(t('Banner berhasil diunggah.', 'Banner uploaded.'), 'success');
      } else {
        notify(json.error || t('Gagal upload banner.', 'Upload failed.'), 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateAd = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/direct-ads', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(newAd),
    });
    const json = await res.json();
    if (!json.ok) {
      notify(json.error || t('Gagal menyimpan campaign.', 'Failed to create campaign.'), 'error');
      return;
    }
    setNewAd({
      advertiser: '',
      title: '',
      imageUrl: '',
      targetUrl: 'https://',
      placement: 'header',
      startDate: new Date().toISOString().slice(0, 10),
      endDate: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      status: 'active',
      priceIdr: 500000,
    });
    await loadDashboard();
    await refreshPublicConfig();
    notify(t('Campaign iklan ditambahkan.', 'Ad campaign created.'), 'success');
  };

  const saveAdSense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const res = await fetch('/api/admin/adsense', {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(data.adsense),
    });
    const json = await res.json();
    if (json.ok) {
      await refreshPublicConfig();
      notify(t('Pengaturan AdSense & ads.txt disimpan.', 'AdSense & ads.txt saved.'), 'success');
    } else {
      notify(json.error || t('Gagal menyimpan AdSense.', 'Failed to save AdSense.'), 'error');
    }
  };

  const saveSiteAndAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;
    const [r1, r2] = await Promise.all([
      fetch('/api/admin/site-settings', { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data.siteSettings) }),
      fetch('/api/admin/ai-config', { method: 'PUT', headers: authHeaders(), body: JSON.stringify(data.aiConfig) }),
    ]);
    if (r1.ok && r2.ok) {
      await refreshPublicConfig();
      notify(t('Pengaturan website & AI disimpan.', 'Site & AI settings saved.'), 'success');
    } else {
      notify(t('Gagal menyimpan pengaturan.', 'Failed to save settings.'), 'error');
    }
  };

  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto py-8">
        <SEOHead title="Admin Dashboard — Creator Studio AI" description="Protected administration console." />
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center text-indigo-600 dark:text-cyan-400">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {setupRequired
                  ? t('Setup Password Admin Pertama', 'Initial Admin Password Setup')
                  : t('Login Admin Dashboard', 'Admin Dashboard Sign In')}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {setupRequired
                  ? t('Buat password minimal 8 karakter untuk mengunci panel admin.', 'Create a password (min 8 chars) to lock the admin panel.')
                  : t('Akses diverifikasi di backend menggunakan sesi Bearer.', 'Access is verified server-side with a Bearer session.')}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-3 text-xs">
            <label className="block space-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-300">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={setupRequired ? 8 : 1}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </label>
            {setupRequired && (
              <label className="block space-y-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {t('Ulangi Password', 'Confirm Password')}
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                />
              </label>
            )}
            {authError && <p className="text-rose-600 dark:text-rose-400">{authError}</p>}
            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
            >
              {setupRequired ? t('Simpan & Masuk Admin', 'Save & Enter Admin') : t('Masuk', 'Sign In')}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SEOHead title="Admin Dashboard — Creator Studio AI" description="Manage ads, inquiries, packages, templates, and AI settings." />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Admin Dashboard
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {t('Kelola AdSense, iklan langsung, permintaan sponsor, template, dan pengaturan AI.', 'Manage AdSense, direct ads, inquiries, templates, and AI settings.')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={loadDashboard} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button type="button" onClick={handleLogout} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer">
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
        {(
          [
            { id: 'overview', label: t('Ringkasan', 'Overview') },
            { id: 'directAds', label: t('Iklan Langsung', 'Direct Ads') },
            { id: 'adsense', label: 'AdSense' },
            { id: 'inquiries', label: `${t('Permintaan', 'Inquiries')} (${data?.summary.newInquiries || 0})` },
            { id: 'packages', label: t('Paket', 'Packages') },
            { id: 'templates', label: 'Templates' },
            { id: 'settings', label: t('AI & Website', 'AI & Site') },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              tab === item.id ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {!data ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500">
          {t('Memuat data admin...', 'Loading admin data...')}
        </div>
      ) : tab === 'overview' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500">{t('Pendapatan Iklan Langsung', 'Direct Ad Revenue')}</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">{formatIdr(data.summary.directRevenue)}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500">{t('Total Kunjungan Halaman', 'Recorded Page Views')}</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">{data.stats.totalPageViews}</p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500">{t('Tayangan / Klik Iklan', 'Ad Views / Clicks')}</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {data.summary.totalImpressions} / {data.summary.totalClicks}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500">{t('Generate AI / Lokal', 'AI / Local Runs')}</p>
              <p className="mt-1 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                {data.stats.aiCalls} / {data.stats.localFallbackCalls}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
            <h2 className="font-display text-sm font-semibold mb-3">{t('Penggunaan Alat Tercatat', 'Recorded Tool Usage')}</h2>
            {Object.keys(data.stats.toolUsage).length === 0 ? (
              <p className="text-xs text-slate-500">{t('Belum ada data penggunaan tercatat.', 'No recorded tool usage yet.')}</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {Object.entries(data.stats.toolUsage)
                  .sort((a, b) => b[1] - a[1])
                  .map(([slug, count]) => (
                    <div key={slug} className="flex items-center justify-between py-2">
                      <span className="text-slate-700 dark:text-slate-300">{slug}</span>
                      <span className="font-mono font-semibold tabular-nums">{count}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      ) : tab === 'directAds' ? (
        <div className="space-y-5">
          <form onSubmit={handleCreateAd} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs">
            <h2 className="font-display text-sm font-semibold">{t('Tambah Campaign Iklan Langsung', 'Add Direct Ad Campaign')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input required placeholder={t('Nama Pengiklan', 'Advertiser')} value={newAd.advertiser} onChange={(e) => setNewAd({ ...newAd, advertiser: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
              <input required placeholder={t('Judul Campaign', 'Campaign Title')} value={newAd.title} onChange={(e) => setNewAd({ ...newAd, title: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
              <input required type="url" placeholder="https://..." value={newAd.targetUrl} onChange={(e) => setNewAd({ ...newAd, targetUrl: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
              <select value={newAd.placement} onChange={(e) => setNewAd({ ...newAd, placement: e.target.value as typeof newAd.placement })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                <option value="header">Header</option>
                <option value="sidebar">Sidebar</option>
                <option value="inFeed">In-Feed</option>
                <option value="toolBottom">Below Tool</option>
                <option value="footer">Footer</option>
              </select>
              <input type="date" value={newAd.startDate} onChange={(e) => setNewAd({ ...newAd, startDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono" />
              <input type="date" value={newAd.endDate} onChange={(e) => setNewAd({ ...newAd, endDate: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono" />
              <input type="number" placeholder={t('Nilai Kontrak (Rp)', 'Price (IDR)')} value={newAd.priceIdr} onChange={(e) => setNewAd({ ...newAd, priceIdr: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums" />
              <div className="md:col-span-2 flex items-center gap-2">
                <input placeholder={t('URL Banner atau klik Upload', 'Banner URL or click Upload')} value={newAd.imageUrl} onChange={(e) => setNewAd({ ...newAd, imageUrl: e.target.value })} className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
                <button type="button" onClick={() => bannerInputRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload</span>
                </button>
                <input ref={bannerInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={handleBannerUpload} />
              </div>
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer">
              <Plus className="w-4 h-4" />
              <span>{t('Simpan Campaign', 'Create Campaign')}</span>
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 overflow-x-auto">
            {data.directAds.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">{t('Belum ada campaign iklan langsung.', 'No direct ad campaigns yet.')}</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Campaign</th>
                    <th className="py-2 pr-3 font-medium">Slot</th>
                    <th className="py-2 pr-3 font-medium">{t('Jadwal', 'Schedule')}</th>
                    <th className="py-2 pr-3 font-medium">Views / Clicks</th>
                    <th className="py-2 pr-3 font-medium">Status</th>
                    <th className="py-2 text-right font-medium">{t('Aksi', 'Action')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.directAds.map((ad) => (
                    <tr key={ad.id}>
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{ad.title}</p>
                        <p className="text-[11px] text-slate-500">{ad.advertiser} · {formatIdr(ad.priceIdr)}</p>
                      </td>
                      <td className="py-2.5 pr-3 capitalize">{ad.placement}</td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap">{ad.startDate} → {ad.endDate}</td>
                      <td className="py-2.5 pr-3 font-mono tabular-nums">{ad.impressions} / {ad.clicks}</td>
                      <td className="py-2.5 pr-3">
                        <select
                          value={ad.status}
                          onChange={async (e) => {
                            await fetch(`/api/admin/direct-ads/${ad.id}`, {
                              method: 'PUT',
                              headers: authHeaders(),
                              body: JSON.stringify({ status: e.target.value }),
                            });
                            await loadDashboard();
                            await refreshPublicConfig();
                          }}
                          className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-[11px]"
                        >
                          <option value="active">Active</option>
                          <option value="paused">Paused</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="ended">Ended</option>
                        </select>
                      </td>
                      <td className="py-2.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/direct-ads/${ad.id}`, { method: 'DELETE', headers: authHeaders() });
                            await loadDashboard();
                            await refreshPublicConfig();
                          }}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : tab === 'adsense' ? (
        <form onSubmit={saveAdSense} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold">Google AdSense Manager</h2>
            <a href="/ads.txt" target="_blank" rel="noreferrer" className="text-indigo-600 dark:text-cyan-400 hover:underline">
              {t('Lihat /ads.txt', 'View /ads.txt')}
            </a>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={data.adsense.enabled}
              onChange={(e) => setData({ ...data, adsense: { ...data.adsense, enabled: e.target.checked } })}
            />
            <span className="font-medium">{t('Aktifkan penayangan slot Google AdSense', 'Enable Google AdSense ad slots')}</span>
          </label>
          <label className="block space-y-1 max-w-md">
            <span className="text-slate-500">Publisher ID</span>
            <input
              type="text"
              placeholder="ca-pub-0000000000000000"
              value={data.adsense.publisherId}
              onChange={(e) => setData({ ...data, adsense: { ...data.adsense, publisherId: e.target.value } })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {(['header', 'sidebar', 'inFeed', 'toolBottom', 'footer'] as const).map((slotKey) => (
              <label key={slotKey} className="space-y-1">
                <span className="text-slate-500 capitalize">Slot ID ({slotKey})</span>
                <input
                  type="text"
                  value={data.adsense.slots[slotKey]}
                  onChange={(e) =>
                    setData({
                      ...data,
                      adsense: { ...data.adsense, slots: { ...data.adsense.slots, [slotKey]: e.target.value } },
                    })
                  }
                  placeholder="1234567890"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </label>
            ))}
          </div>
          <label className="block space-y-1">
            <span className="text-slate-500">Isi file ads.txt</span>
            <textarea
              rows={4}
              value={data.adsense.adsTxt}
              onChange={(e) => setData({ ...data, adsense: { ...data.adsense, adsTxt: e.target.value } })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
            />
          </label>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer">
            <Save className="w-4 h-4" />
            <span>{t('Simpan AdSense', 'Save AdSense')}</span>
          </button>
        </form>
      ) : tab === 'inquiries' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          {data.adInquiries.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">{t('Belum ada permintaan pengiklan masuk.', 'No advertiser inquiries yet.')}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {data.adInquiries.map((inq) => (
                <div key={inq.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {inq.name} {inq.company ? `· ${inq.company}` : ''}
                    </p>
                    <p className="text-slate-500">{inq.email} · {inq.budget || '-'} · {inq.packageId}</p>
                    {inq.message && <p className="text-slate-700 dark:text-slate-300">{inq.message}</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={inq.status}
                      onChange={async (e) => {
                        await fetch(`/api/admin/inquiries/${inq.id}`, {
                          method: 'PUT',
                          headers: authHeaders(),
                          body: JSON.stringify({ status: e.target.value }),
                        });
                        await loadDashboard();
                      }}
                      className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/inquiries/${inq.id}`, { method: 'DELETE', headers: authHeaders() });
                        await loadDashboard();
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : tab === 'packages' ? (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/admin/packages', { method: 'POST', headers: authHeaders(), body: JSON.stringify(newPkg) });
              setNewPkg({ name: '', placement: 'header', durationDays: 30, priceIdr: 750000, descriptionId: '', descriptionEn: '' });
              await loadDashboard();
              await refreshPublicConfig();
              notify(t('Paket iklan ditambahkan.', 'Package added.'), 'success');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs"
          >
            <h2 className="font-display text-sm font-semibold">{t('Tambah Paket Jasa Iklan', 'Add Ad Package')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input required placeholder={t('Nama paket', 'Package name')} value={newPkg.name} onChange={(e) => setNewPkg({ ...newPkg, name: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
              <select value={newPkg.placement} onChange={(e) => setNewPkg({ ...newPkg, placement: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                <option value="header">header</option>
                <option value="sidebar">sidebar</option>
                <option value="toolBottom">toolBottom</option>
                <option value="inFeed">inFeed</option>
                <option value="footer">footer</option>
              </select>
              <input type="number" placeholder="Harga (IDR)" value={newPkg.priceIdr} onChange={(e) => setNewPkg({ ...newPkg, priceIdr: Number(e.target.value) })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono" />
              <input placeholder="Deskripsi ID" value={newPkg.descriptionId} onChange={(e) => setNewPkg({ ...newPkg, descriptionId: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
              <input placeholder="Description EN" value={newPkg.descriptionEn} onChange={(e) => setNewPkg({ ...newPkg, descriptionEn: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer">{t('Tambah Paket', 'Add Package')}</button>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {data.adPackages.map((pkg) => (
              <div key={pkg.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{pkg.name} · {formatIdr(pkg.priceIdr)}</p>
                  <p className="text-slate-500">{pkg.placement} · {pkg.durationDays} days</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/packages/${pkg.id}`, { method: 'DELETE', headers: authHeaders() });
                    await loadDashboard();
                    await refreshPublicConfig();
                  }}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : tab === 'templates' ? (
        <div className="space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await fetch('/api/admin/templates', { method: 'POST', headers: authHeaders(), body: JSON.stringify(newTpl) });
              setNewTpl({ title: '', toolSlug: 'script-writer', platform: 'YouTube', niche: 'Umum', language: 'id', content: '' });
              await loadDashboard();
              await refreshPublicConfig();
              notify(t('Template berhasil ditambahkan.', 'Template added.'), 'success');
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 text-xs"
          >
            <h2 className="font-display text-sm font-semibold">{t('Tambah Template Konten', 'Add Content Template')}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input required placeholder={t('Judul template', 'Template title')} value={newTpl.title} onChange={(e) => setNewTpl({ ...newTpl, title: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
              <select value={newTpl.toolSlug} onChange={(e) => setNewTpl({ ...newTpl, toolSlug: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
                {TOOLS.filter((x) => x.usesAi).map((x) => <option key={x.slug} value={x.slug}>{x.nameId}</option>)}
              </select>
              <input placeholder="Niche" value={newTpl.niche} onChange={(e) => setNewTpl({ ...newTpl, niche: e.target.value })} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            </div>
            <textarea required rows={3} placeholder={t('Isi kerangka / prompt template...', 'Template structure / notes...')} value={newTpl.content} onChange={(e) => setNewTpl({ ...newTpl, content: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950" />
            <button type="submit" className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer">{t('Simpan Template', 'Save Template')}</button>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {data.templates.map((tpl) => (
              <div key={tpl.id} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">{tpl.title}</p>
                  <p className="text-slate-500">{tpl.toolSlug} · {tpl.platform} · {tpl.niche}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/templates/${tpl.id}`, { method: 'DELETE', headers: authHeaders() });
                    await loadDashboard();
                    await refreshPublicConfig();
                  }}
                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={saveSiteAndAi} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
          <h2 className="font-display text-sm font-semibold">{t('Konfigurasi AI & Pengaturan Website', 'AI & Site Settings')}</h2>
          <p className="text-slate-500">
            {t('Status GEMINI_API_KEY di server:', 'Server GEMINI_API_KEY status:')}{' '}
            <span className={data.aiConfigured ? 'font-semibold text-emerald-600' : 'font-semibold text-amber-600'}>
              {data.aiConfigured ? t('Tersambung', 'Connected') : t('Belum diatur (Settings > Secrets)', 'Not configured (Settings > Secrets)')}
            </span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-slate-500">Model Gemini</span>
              <select
                value={data.aiConfig.model}
                onChange={(e) => setData({ ...data, aiConfig: { ...data.aiConfig, model: e.target.value as 'gemini-helium' | 'gemini-3.5-flash-lite' } })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              >
                <option value="gemini-helium">gemini-helium (Default)</option>
                <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite (Fast Lite)</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">{t('Nama Website', 'Site Name')}</span>
              <input
                type="text"
                value={data.siteSettings.siteName}
                onChange={(e) => setData({ ...data, siteSettings: { ...data.siteSettings, siteName: e.target.value } })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">Contact Email</span>
              <input
                type="email"
                value={data.siteSettings.contactEmail}
                onChange={(e) => setData({ ...data, siteSettings: { ...data.siteSettings, contactEmail: e.target.value } })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500">Canonical Base URL</span>
              <input
                type="url"
                placeholder="https://domainanda.com"
                value={data.siteSettings.canonicalUrl}
                onChange={(e) => setData({ ...data, siteSettings: { ...data.siteSettings, canonicalUrl: e.target.value } })}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
            </label>
          </div>
          <label className="block space-y-1">
            <span className="text-slate-500">{t('Instruksi Tambahan AI (System Note)', 'Custom AI System Guideline')}</span>
            <textarea
              rows={3}
              value={data.aiConfig.customSystemNote}
              onChange={(e) => setData({ ...data, aiConfig: { ...data.aiConfig, customSystemNote: e.target.value } })}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
            />
          </label>
          <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer">
            <Save className="w-4 h-4" />
            <span>{t('Simpan Pengaturan', 'Save Settings')}</span>
          </button>
        </form>
      )}
    </div>
  );
};
