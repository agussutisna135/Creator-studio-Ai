import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface AdSenseSlotConfig {
  header: string;
  sidebar: string;
  toolBottom: string;
  inFeed: string;
  footer: string;
}

export interface AdSenseConfig {
  enabled: boolean;
  publisherId: string;
  adsTxt: string;
  slots: AdSenseSlotConfig;
}

export type AdPlacement = 'header' | 'sidebar' | 'toolBottom' | 'inFeed' | 'footer';
export type AdStatus = 'active' | 'paused' | 'scheduled' | 'ended';

export interface DirectAd {
  id: string;
  advertiser: string;
  title: string;
  imageUrl: string;
  targetUrl: string;
  placement: AdPlacement;
  startDate: string;
  endDate: string;
  status: AdStatus;
  priceIdr: number;
  impressions: number;
  clicks: number;
  createdAt: string;
}

export interface AdPackage {
  id: string;
  name: string;
  placement: AdPlacement;
  durationDays: number;
  priceIdr: number;
  descriptionId: string;
  descriptionEn: string;
  active: boolean;
}

export interface AdInquiry {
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
}

export interface CustomTemplate {
  id: string;
  title: string;
  toolSlug: string;
  platform: string;
  niche: string;
  language: 'id' | 'en';
  content: string;
  createdAt: string;
}

export interface SiteSettings {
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
}

export interface AiConfig {
  model: 'gemini-helium' | 'gemini-3.5-flash-lite';
  enableLocalFallback: boolean;
  defaultStyle: string;
  customSystemNote: string;
}

export interface AdminRecord {
  passwordHash: string | null;
  salt: string | null;
  createdAt: string | null;
}

export interface SiteStats {
  totalPageViews: number;
  toolUsage: Record<string, number>;
  aiCalls: number;
  localFallbackCalls: number;
  lastUpdated: string;
}

export interface AppStoreData {
  admin: AdminRecord;
  siteSettings: SiteSettings;
  aiConfig: AiConfig;
  adsense: AdSenseConfig;
  directAds: DirectAd[];
  adPackages: AdPackage[];
  adInquiries: AdInquiry[];
  templates: CustomTemplate[];
  stats: SiteStats;
}

export const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

export const ALLOWED_MODELS: ReadonlyArray<AiConfig['model']> = [
  'gemini-helium',
  'gemini-3.5-flash-lite',
];

export const TOOL_SLUGS: ReadonlyArray<string> = [
  'content-generator',
  'seo-title',
  'hashtag-generator',
  'keyword-research',
  'youtube-description',
  'thumbnail-studio',
  'script-writer',
  'content-ideas',
  'trend-radar',
  'competitor-analysis',
  'caption-copywriting',
  'affiliate-studio',
  'article-generator',
  'visual-prompt',
  'content-repurposing',
  'voice-over',
  'subtitle-studio',
  'teleprompter',
  'content-planner',
  'analytics',
  'brand-kit',
  'library',
  'ai-assistant',
];

function createDefaultStore(): AppStoreData {
  return {
    admin: {
      passwordHash: null,
      salt: null,
      createdAt: null,
    },
    siteSettings: {
      siteName: 'Creator Studio AI',
      taglineId: 'Platform gratis serba ada untuk content creator, YouTuber, TikToker, blogger, affiliate marketer, dan UMKM.',
      taglineEn: 'Free all-in-one platform for content creators, YouTubers, TikTokers, bloggers, affiliate marketers, and SMEs.',
      defaultLanguage: 'id',
      contactEmail: 'hello@creatorstudio.id',
      canonicalUrl: process.env.APP_URL || '',
      socialYoutube: '',
      socialInstagram: '',
      socialTiktok: '',
      maintenanceNote: '',
    },
    aiConfig: {
      model: 'gemini-helium',
      enableLocalFallback: true,
      defaultStyle: 'engaging',
      customSystemNote: '',
    },
    adsense: {
      enabled: false,
      publisherId: '',
      adsTxt: '# Tambahkan entri ads.txt Google AdSense Anda di Admin Dashboard\n# Contoh: google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0\n',
      slots: {
        header: '',
        sidebar: '',
        toolBottom: '',
        inFeed: '',
        footer: '',
      },
    },
    directAds: [],
    adPackages: [
      {
        id: 'pkg-header-30',
        name: 'Header Banner 30 Hari',
        placement: 'header',
        durationDays: 30,
        priceIdr: 750000,
        descriptionId: 'Banner responsif di bagian atas halaman tool dengan visibilitas tinggi tanpa mengganggu tombol interaktif.',
        descriptionEn: 'Responsive top banner across tool pages with high visibility away from interactive buttons.',
        active: true,
      },
      {
        id: 'pkg-sidebar-30',
        name: 'Sidebar Spotlight 30 Hari',
        placement: 'sidebar',
        durationDays: 30,
        priceIdr: 500000,
        descriptionId: 'Tampil di panel navigasi desktop untuk menjangkau creator aktif setiap hari.',
        descriptionEn: 'Featured in the desktop sidebar to reach active daily creators.',
        active: true,
      },
      {
        id: 'pkg-toolbottom-30',
        name: 'Below Tool Output 30 Hari',
        placement: 'toolBottom',
        durationDays: 30,
        priceIdr: 600000,
        descriptionId: 'Penempatan natural di bawah hasil generator dan editor.',
        descriptionEn: 'Natural placement positioned cleanly below generator and editor outputs.',
        active: true,
      },
    ],
    adInquiries: [],
    templates: [
      {
        id: 'tpl-yt-review-id',
        title: 'Review Produk Teknologi (YouTube)',
        toolSlug: 'script-writer',
        platform: 'YouTube',
        niche: 'Teknologi',
        language: 'id',
        content: 'Hook (0-15d): Masalah nyata yang dialami pengguna sebelum memakai produk.\nUnboxing & Kesan Awal (15-60d): Desain, build quality, dan isi kotak.\nPengujian Utama (1-5m): 3 skenario pemakaian harian.\nKelebihan & Kekurangan Jujur (5-7m): Seimbang dan objektif.\nKesimpulan & CTA (7-8m): Siapa yang cocok membeli dan ajakan komentar.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tpl-umkm-softsell',
        title: 'Soft Selling UMKM Lokal (TikTok/Reels)',
        toolSlug: 'caption-copywriting',
        platform: 'TikTok',
        niche: 'UMKM & Kuliner',
        language: 'id',
        content: 'Hook: "Awalnya cuma coba-coba bikin untuk keluarga, eh malah banyak yang pesan ulang."\nCerita: Bagikan proses bahan baku pilihan dan detail produksi.\nBukti: Cerita jujur dari pelanggan pertama (hanya gunakan pengalaman nyata).\nCTA lembut: "Cek info lengkap di bio kalau penasaran variannya."',
        createdAt: new Date().toISOString(),
      },
    ],
    stats: {
      totalPageViews: 0,
      toolUsage: {},
      aiCalls: 0,
      localFallbackCalls: 0,
      lastUpdated: new Date().toISOString(),
    },
  };
}

function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

let cachedStore: AppStoreData | null = null;

export function loadStore(): AppStoreData {
  ensureDirs();
  if (cachedStore) return cachedStore;
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<AppStoreData>;
      const defaults = createDefaultStore();
      cachedStore = {
        ...defaults,
        ...parsed,
        admin: { ...defaults.admin, ...(parsed.admin || {}) },
        siteSettings: { ...defaults.siteSettings, ...(parsed.siteSettings || {}) },
        aiConfig: { ...defaults.aiConfig, ...(parsed.aiConfig || {}) },
        adsense: {
          ...defaults.adsense,
          ...(parsed.adsense || {}),
          slots: { ...defaults.adsense.slots, ...(parsed.adsense?.slots || {}) },
        },
        stats: {
          ...defaults.stats,
          ...(parsed.stats || {}),
          toolUsage: { ...(parsed.stats?.toolUsage || {}) },
        },
        directAds: Array.isArray(parsed.directAds) ? parsed.directAds : defaults.directAds,
        adPackages: Array.isArray(parsed.adPackages) ? parsed.adPackages : defaults.adPackages,
        adInquiries: Array.isArray(parsed.adInquiries) ? parsed.adInquiries : defaults.adInquiries,
        templates: Array.isArray(parsed.templates) ? parsed.templates : defaults.templates,
      };
      return cachedStore;
    } catch {
      cachedStore = createDefaultStore();
      saveStore(cachedStore);
      return cachedStore;
    }
  }
  cachedStore = createDefaultStore();
  saveStore(cachedStore);
  return cachedStore;
}

export function saveStore(data: AppStoreData): void {
  ensureDirs();
  data.stats.lastUpdated = new Date().toISOString();
  cachedStore = data;
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function hashPassword(password: string, existingSalt?: string): { hash: string; salt: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { hash: derived, salt };
}

export function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(storedHash, 'hex');
    if (derived.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derived, storedBuf);
  } catch {
    return false;
  }
}

export function safeTimingEqualsString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafeImageSrc(src: string): boolean {
  if (!src) return false;
  if (src.startsWith('/uploads/') && !src.includes('..')) return true;
  if (src.startsWith('/src/assets/')) return true;
  return isSafeHttpUrl(src);
}

export function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeId(value: unknown): string {
  if (typeof value !== 'string') return crypto.randomUUID();
  const cleaned = value.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return cleaned || crypto.randomUUID();
}
