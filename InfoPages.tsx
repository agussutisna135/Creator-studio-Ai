import React from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { useApp } from '../context/AppContext';

export const AboutPage: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="max-w-3xl space-y-5">
      <SEOHead title="About — Creator Studio AI" description="About Creator Studio AI free creator platform." />
      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{t('Tentang Creator Studio AI', 'About Creator Studio AI')}</h1>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          {t(
            'Creator Studio AI adalah platform gratis serba ada yang dibuat untuk membantu content creator, YouTuber, TikToker, blogger, affiliate marketer, dan UMKM menyiapkan ide, judul SEO, naskah, thumbnail, subtitle, hingga kalender konten tanpa biaya langganan.',
            'Creator Studio AI is a free all-in-one platform built for content creators, YouTubers, TikTokers, bloggers, affiliate marketers, and SMEs to plan, script, design thumbnails, edit subtitles, and schedule content with zero subscriptions.'
          )}
        </p>
        <p>
          {t(
            'Kami tidak menjual paket Premium atau mengunci fitur di balik paywall. Keberlanjutan website ini hanya didukung oleh Google AdSense serta penayangan iklan banner langsung dari mitra yang relevan.',
            'We do not offer paid tiers or lock tools behind paywalls. Operations are supported solely through Google AdSense and direct sponsor banners placed respectfully.'
          )}
        </p>
        <p>
          {t(
            'Kami juga berkomitmen menjaga kejujuran data: tidak ada angka volume pencarian, statistik tren, atau metrik kompetitor palsu yang dibuat-buat.',
            'We prioritize honest tooling: no fabricated search volumes, fake trending scores, or simulated competitor analytics.'
          )}
        </p>
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { t, publicConfig } = useApp();
  const email = publicConfig?.siteSettings.contactEmail || 'hello@creatorstudio.id';
  return (
    <div className="max-w-3xl space-y-5">
      <SEOHead title="Contact — Creator Studio AI" description="Contact Creator Studio AI team." />
      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{t('Kontak Kami', 'Contact Us')}</h1>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          {t(
            'Untuk pertanyaan umum, masukan fitur, atau laporan teknis, silakan hubungi pengelola melalui email berikut:',
            'For general inquiries, feature feedback, or technical reports, reach us at:'
          )}
        </p>
        <p className="font-mono text-base font-semibold text-indigo-600 dark:text-cyan-400">{email}</p>
        <p>
          {t('Ingin bekerja sama memasang iklan banner langsung? ', 'Interested in direct sponsor banner placement? ')}
          <Link to="/advertise" className="font-medium text-indigo-600 dark:text-cyan-400 hover:underline">
            {t('Kunjungi halaman Advertise With Us.', 'Visit our Advertise With Us page.')}
          </Link>
        </p>
      </div>
    </div>
  );
};

export const PrivacyPage: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="max-w-3xl space-y-5">
      <SEOHead title="Privacy Policy — Creator Studio AI" description="Privacy policy for Creator Studio AI." />
      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{t('Kebijakan Privasi', 'Privacy Policy')}</h1>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          {t(
            'Proyek, jadwal konten, Brand Kit, favorit, dan riwayat penggunaan Anda disimpan secara lokal di browser Anda menggunakan localStorage dan IndexedDB. Kami tidak mewajibkan pendaftaran akun untuk menggunakan alat kreator.',
            'Your projects, content schedules, Brand Kit, favorites, and history are stored locally in your browser using localStorage and IndexedDB. No user account is required.'
          )}
        </p>
        <p>
          {t(
            'Saat Anda memilih tombol Generate dengan Gemini AI, teks prompt dikirim ke backend kami untuk diproses melalui Gemini API tanpa disimpan sebagai profil pribadi.',
            'When you click Generate with Gemini AI, your prompt is sent to our backend and processed through the Gemini API with stateless requests (store: false).'
          )}
        </p>
        <p>
          {t(
            'Website ini dapat menampilkan iklan dari Google AdSense atau mitra iklan langsung. Layanan iklan pihak ketiga dapat menggunakan cookie sesuai kebijakan privasi masing-masing penyedia.',
            'This site may display ads from Google AdSense or direct sponsors. Third-party ad networks may use cookies according to their respective privacy policies.'
          )}
        </p>
      </div>
    </div>
  );
};

export const TermsPage: React.FC = () => {
  const { t } = useApp();
  return (
    <div className="max-w-3xl space-y-5">
      <SEOHead title="Terms of Service — Creator Studio AI" description="Terms of service for Creator Studio AI." />
      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{t('Ketentuan Layanan', 'Terms of Service')}</h1>
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
        <p>
          {t(
            'Creator Studio AI disediakan gratis untuk penggunaan pribadi, kreator, maupun kebutuhan bisnis UMKM. Anda bertanggung jawab penuh untuk meninjau, menyunting, dan memverifikasi fakta dari seluruh draf konten sebelum dipublikasikan.',
            'Creator Studio AI is provided free of charge for personal, creator, and SME use. You are responsible for reviewing, editing, and fact-checking all generated drafts prior to publication.'
          )}
        </p>
        <p>
          {t(
            'Selalu gunakan fitur Backup JSON di Content Library secara berkala karena data lokal disimpan pada perangkat masing-masing browser.',
            'Use the JSON Backup option in Content Library regularly since local projects reside within your browser storage.'
          )}
        </p>
      </div>
    </div>
  );
};
