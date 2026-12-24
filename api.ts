const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export interface AdSensePublicConfig {
  enabled: boolean;
  publisherId: string;
  slots: {
    header: string;
    sidebar: string;
    toolBottom: string;
    inFeed: string;
    footer: string;
  };
}

export interface PublicDirectAd {
  id: string;
  advertiser: string;
  title: string;
  imageUrl: string;
  targetUrl: string;
  placement: 'header' | 'sidebar' | 'toolBottom' | 'inFeed' | 'footer';
  startDate: string;
  endDate: string;
}

export interface PublicAdPackage {
  id: string;
  name: string;
  placement: string;
  durationDays: number;
  priceIdr: number;
  descriptionId: string;
  descriptionEn: string;
  active: boolean;
}

export interface PublicTemplate {
  id: string;
  title: string;
  toolSlug: string;
  platform: string;
  niche: string;
  language: 'id' | 'en';
  content: string;
  createdAt: string;
}

export interface PublicConfigResponse {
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
  adsense: AdSensePublicConfig;
  activeAds: PublicDirectAd[];
  adPackages: PublicAdPackage[];
  templates: PublicTemplate[];
  ai: {
    configured: boolean;
    model: string;
    localFallbackEnabled: boolean;
  };
}

export async function fetchPublicConfig(): Promise<PublicConfigResponse | null> {
  try {
    const res = await fetch(`${API_BASE}/api/public/config`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function trackPageView(toolSlug?: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/public/track-view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ toolSlug: toolSlug || '' }),
    });
  } catch {
    // non-blocking
  }
}

export async function trackLocalRun(): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/public/track-local-run`, { method: 'POST' });
  } catch {
    // non-blocking
  }
}

export async function trackAdImpression(adId: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/public/ad-impression`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adId }),
    });
  } catch {
    // non-blocking
  }
}

export async function trackAdClick(adId: string): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/public/ad-click`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adId }),
    });
  } catch {
    // non-blocking
  }
}

export interface AiGenerateRequest {
  tool: string;
  topic: string;
  niche: string;
  platform: string;
  language: 'id' | 'en';
  style: string;
  audience: string;
  extra?: string;
}

export interface AiGenerateResponse<T = unknown> {
  ok: boolean;
  mode?: 'ai';
  model?: string;
  data?: T;
  text?: string;
  error?: string;
  code?: string;
  aiAvailable?: boolean;
}

export async function callAiGenerate<T = unknown>(payload: AiGenerateRequest): Promise<AiGenerateResponse<T>> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    return json as AiGenerateResponse<T>;
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      aiAvailable: false,
      error: 'Tidak dapat menghubungi backend AI. Anda dapat menggunakan Mode Lokal.',
    };
  }
}

export async function callAiChat(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  language: 'id' | 'en'
): Promise<{ ok: boolean; reply?: string; model?: string; error?: string; code?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, language }),
    });
    return await res.json();
  } catch {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Koneksi ke server AI terputus. Coba lagi atau gunakan panduan cepat lokal.',
    };
  }
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard
      .writeText(text)
      .then(() => true)
      .catch(() => false);
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Promise.resolve(ok);
  } catch {
    return Promise.resolve(false);
  }
}

export function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
