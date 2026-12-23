import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { chatWithGemini, generateWithGemini, isGeminiConfigured, type ChatMessage } from './server/gemini.ts';
import {
  ALLOWED_MODELS,
  TOOL_SLUGS,
  UPLOADS_DIR,
  hashPassword,
  isSafeHttpUrl,
  isSafeImageSrc,
  loadStore,
  safeTimingEqualsString,
  sanitizeId,
  sanitizeText,
  saveStore,
  verifyPassword,
  type AdPlacement,
  type AdStatus,
  type AiConfig,
  type DirectAd,
} from './server/store.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const revokedTokens = new Set<string>();

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'admin', exp: Date.now() + TOKEN_TTL_MS, jti: crypto.randomBytes(12).toString('hex') })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!safeTimingEqualsString(sig, expectedSig)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8')) as { role?: string; exp?: number };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function getBearerToken(req: Request): string {
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return '';
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const token = getBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ ok: false, error: 'Akses admin diperlukan. Silakan login terlebih dahulu.' });
    return;
  }
  next();
}

function getEnvAdminPassword(): string {
  return process.env.ADMIN_PASSWORD?.trim() || '';
}

function isAdminConfigured(): boolean {
  if (getEnvAdminPassword().length > 0) return true;
  const store = loadStore();
  return Boolean(store.admin.passwordHash && store.admin.salt);
}

const VALID_PLACEMENTS: ReadonlyArray<AdPlacement> = ['header', 'sidebar', 'toolBottom', 'inFeed', 'footer'];
const VALID_STATUSES: ReadonlyArray<AdStatus> = ['active', 'paused', 'scheduled', 'ended'];

function isAdCurrentlyLive(ad: DirectAd): boolean {
  if (ad.status !== 'active' && ad.status !== 'scheduled') return false;
  const today = new Date().toISOString().slice(0, 10);
  if (ad.startDate && ad.startDate > today) return false;
  if (ad.endDate && ad.endDate < today) return false;
  return true;
}

const TOOL_SCHEMAS: Record<string, Record<string, unknown>> = {
  'content-generator': {
    type: 'object',
    properties: {
      titles: { type: 'array', items: { type: 'string' } },
      hooks: { type: 'array', items: { type: 'string' } },
      description: { type: 'string' },
      caption: { type: 'string' },
      hashtags: { type: 'array', items: { type: 'string' } },
      keywords: { type: 'array', items: { type: 'string' } },
      scriptOutline: { type: 'array', items: { type: 'string' } },
      cta: { type: 'array', items: { type: 'string' } },
      thumbnailConcept: {
        type: 'object',
        properties: {
          headline: { type: 'string' },
          visualScene: { type: 'string' },
          colorMood: { type: 'string' },
          composition: { type: 'string' },
        },
        required: ['headline', 'visualScene', 'colorMood', 'composition'],
      },
    },
    required: ['titles', 'hooks', 'description', 'caption', 'hashtags', 'keywords', 'scriptOutline', 'cta', 'thumbnailConcept'],
  },
  'seo-title': {
    type: 'object',
    properties: {
      titles: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            text: { type: 'string' },
            angle: { type: 'string' },
            charCount: { type: 'integer' },
            tip: { type: 'string' },
          },
          required: ['text', 'angle', 'charCount', 'tip'],
        },
      },
      recommendations: { type: 'array', items: { type: 'string' } },
    },
    required: ['titles', 'recommendations'],
  },
  'hashtag-generator': {
    type: 'object',
    properties: {
      general: { type: 'array', items: { type: 'string' } },
      niche: { type: 'array', items: { type: 'string' } },
      local: { type: 'array', items: { type: 'string' } },
      brand: { type: 'array', items: { type: 'string' } },
      strategyTip: { type: 'string' },
    },
    required: ['general', 'niche', 'local', 'brand', 'strategyTip'],
  },
  'keyword-research': {
    type: 'object',
    properties: {
      primaryKeywords: { type: 'array', items: { type: 'string' } },
      longTailKeywords: { type: 'array', items: { type: 'string' } },
      searchIntents: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            keyword: { type: 'string' },
            intent: { type: 'string' },
            contentAngle: { type: 'string' },
          },
          required: ['keyword', 'intent', 'contentAngle'],
        },
      },
      questions: { type: 'array', items: { type: 'string' } },
      dataNote: { type: 'string' },
    },
    required: ['primaryKeywords', 'longTailKeywords', 'searchIntents', 'questions', 'dataNote'],
  },
  'youtube-description': {
    type: 'object',
    properties: {
      description: { type: 'string' },
      timestamps: { type: 'array', items: { type: 'string' } },
      tags: { type: 'array', items: { type: 'string' } },
      cta: { type: 'string' },
      pinnedComment: { type: 'string' },
    },
    required: ['description', 'timestamps', 'tags', 'cta', 'pinnedComment'],
  },
  'script-writer': {
    type: 'object',
    properties: {
      title: { type: 'string' },
      format: { type: 'string' },
      openingHook: { type: 'string' },
      sections: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            timecode: { type: 'string' },
            heading: { type: 'string' },
            visual: { type: 'string' },
            voiceOver: { type: 'string' },
            onScreenText: { type: 'string' },
          },
          required: ['timecode', 'heading', 'visual', 'voiceOver', 'onScreenText'],
        },
      },
      closingCta: { type: 'string' },
      fullVoiceOver: { type: 'string' },
    },
    required: ['title', 'format', 'openingHook', 'sections', 'closingCta', 'fullVoiceOver'],
  },
  'content-ideas': {
    type: 'object',
    properties: {
      ideas: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            format: { type: 'string' },
            pillar: { type: 'string' },
            hook: { type: 'string' },
            whyItFits: { type: 'string' },
          },
          required: ['title', 'format', 'pillar', 'hook', 'whyItFits'],
        },
      },
    },
    required: ['ideas'],
  },
  'caption-copywriting': {
    type: 'object',
    properties: {
      variants: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            style: { type: 'string' },
            headline: { type: 'string' },
            body: { type: 'string' },
            cta: { type: 'string' },
          },
          required: ['style', 'headline', 'body', 'cta'],
        },
      },
    },
    required: ['variants'],
  },
  'affiliate-studio': {
    type: 'object',
    properties: {
      hooks: { type: 'array', items: { type: 'string' } },
      reviewOutline: { type: 'array', items: { type: 'string' } },
      promoScript: { type: 'string' },
      shortCaption: { type: 'string' },
      pros: { type: 'array', items: { type: 'string' } },
      consNotes: { type: 'array', items: { type: 'string' } },
      ctaList: { type: 'array', items: { type: 'string' } },
    },
    required: ['hooks', 'reviewOutline', 'promoScript', 'shortCaption', 'pros', 'consNotes', 'ctaList'],
  },
  'article-generator': {
    type: 'object',
    properties: {
      seoTitle: { type: 'string' },
      metaDescription: { type: 'string' },
      slug: { type: 'string' },
      outline: { type: 'array', items: { type: 'string' } },
      articleMarkdown: { type: 'string' },
      faqs: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            answer: { type: 'string' },
          },
          required: ['question', 'answer'],
        },
      },
    },
    required: ['seoTitle', 'metaDescription', 'slug', 'outline', 'articleMarkdown', 'faqs'],
  },
  'visual-prompt': {
    type: 'object',
    properties: {
      prompts: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            label: { type: 'string' },
            promptId: { type: 'string' },
            promptEn: { type: 'string' },
            negativePrompt: { type: 'string' },
            aspectRatio: { type: 'string' },
          },
          required: ['label', 'promptId', 'promptEn', 'negativePrompt', 'aspectRatio'],
        },
      },
    },
    required: ['prompts'],
  },
  'content-repurposing': {
    type: 'object',
    properties: {
      youtubeScriptIntro: { type: 'string' },
      shortVideoScript: { type: 'string' },
      instagramCarousel: { type: 'array', items: { type: 'string' } },
      threadPosts: { type: 'array', items: { type: 'string' } },
      linkedinPost: { type: 'string' },
      blogSummary: { type: 'string' },
    },
    required: ['youtubeScriptIntro', 'shortVideoScript', 'instagramCarousel', 'threadPosts', 'linkedinPost', 'blogSummary'],
  },
  'competitor-analysis': {
    type: 'object',
    properties: {
      strengths: { type: 'array', items: { type: 'string' } },
      gaps: { type: 'array', items: { type: 'string' } },
      titleImprovements: { type: 'array', items: { type: 'string' } },
      thumbnailSuggestions: { type: 'array', items: { type: 'string' } },
      actionPlan: { type: 'array', items: { type: 'string' } },
    },
    required: ['strengths', 'gaps', 'titleImprovements', 'thumbnailSuggestions', 'actionPlan'],
  },
  'trend-radar': {
    type: 'object',
    properties: {
      angles: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            topic: { type: 'string' },
            angle: { type: 'string' },
            platformFit: { type: 'string' },
            urgencyNote: { type: 'string' },
          },
          required: ['topic', 'angle', 'platformFit', 'urgencyNote'],
        },
      },
      dataSourceNotice: { type: 'string' },
    },
    required: ['angles', 'dataSourceNotice'],
  },
};

function buildToolPrompt(
  tool: string,
  payload: {
    topic: string;
    niche: string;
    platform: string;
    language: string;
    style: string;
    audience: string;
    extra?: string;
  }
): { system: string; prompt: string } {
  const isEn = payload.language === 'en';
  const langLabel = isEn ? 'English' : 'Bahasa Indonesia';
  const store = loadStore();
  const customNote = store.aiConfig.customSystemNote ? `\nAdditional studio guideline: ${store.aiConfig.customSystemNote}` : '';

  const system = `You are Creator Studio AI, a practical content strategy and copywriting assistant for YouTubers, TikTokers, bloggers, affiliate marketers, and Indonesian/global SMEs (UMKM).
Respond strictly in ${langLabel}.
CRITICAL HONESTY RULE: Never fabricate live search volumes, trending percentages, monthly traffic numbers, or fake analytics data. Clearly state qualitative recommendations only.${customNote}`;

  const ctx = `Topic / Brief: ${payload.topic}
Niche: ${payload.niche || 'General'}
Target Platform: ${payload.platform || 'YouTube'}
Content Style: ${payload.style || 'Engaging & Practical'}
Target Audience: ${payload.audience || 'General creators & buyers'}
${payload.extra ? `Additional Context / Source Notes:\n${payload.extra}` : ''}`;

  const taskInstructions: Record<string, string> = {
    'content-generator':
      'Generate a complete content pack: 5 clickable titles, 3 opening hooks, 1 SEO description, 1 social caption, 12 hashtags, 8 keywords, 5 script outline steps, 3 CTA options, and 1 thumbnail concept (headline, visualScene, colorMood, composition).',
    'seo-title':
      'Generate 12 distinct SEO-friendly title variations covering curiosity, how-to, listicle, problem-solution, and comparison angles. Include exact character count and 1 practical optimization tip per title, plus 4 overall recommendations.',
    'hashtag-generator':
      'Generate categorized hashtags: 8 general, 8 niche, 6 local/regional, and 6 brand-building hashtags. Include 1 concise strategy tip on optimal hashtag count for the target platform.',
    'keyword-research':
      'Suggest 6 primary keywords, 8 long-tail keywords, 6 search intent mappings (informational/commercial/transactional/navigational), and 6 audience questions. Do NOT invent fake search volume numbers; in dataNote remind the user to verify volume in Google Keyword Planner or Search Console.',
    'youtube-description':
      'Write a structured SEO-ready YouTube description with clear intro hook, summary, key takeaways, 5 sample chapter timestamps, 15 comma-ready tags, 1 strong CTA, and 1 engaging pinned comment.',
    'script-writer':
      'Write a practical video script with storyboard cues: title, format, strong opening hook, 5-6 chronological sections (timecode, heading, visual direction, voiceOver narration, onScreenText), closing CTA, and clean combined fullVoiceOver text ready for teleprompter/VO.',
    'content-ideas':
      'Provide 8 actionable content ideas suited for the platform, niche, and audience. For each include title, format, content pillar, opening hook, and brief explanation of why it resonates.',
    'caption-copywriting':
      'Write 4 distinct caption/copywriting variants: Soft Selling, Hard Selling, Storytelling, and Direct Promotion. Each has style, headline, body, and cta.',
    'affiliate-studio':
      'Create ethical, persuasive affiliate promotion material: 4 scroll-stopping hooks, 5 honest review outline points, 1 short video promo script, 1 social caption, 4 realistic strengths to highlight, 3 balanced considerations/cons notes to build trust, and 3 clear CTAs.',
    'article-generator':
      'Create an SEO article package: seoTitle (<=60 chars), metaDescription (120-160 chars), url slug, 5-6 H2/H3 outline points, a readable markdown article (600-900 words) with headings and bullet points, and 4 relevant FAQ pairs.',
    'visual-prompt':
      'Generate 4 detailed visual prompts for AI image/video creation. Each must include a label, promptId (in Indonesian), promptEn (in English with composition, lighting, lens, subject, mood), negativePrompt, and aspectRatio suited to the platform.',
    'content-repurposing':
      'Repurpose the provided brief/content into 6 platform formats: youtubeScriptIntro, shortVideoScript (30-45s), instagramCarousel (6 slide texts), threadPosts (5 concise posts for Threads/X), linkedinPost, and blogSummary.',
    'competitor-analysis':
      'Analyze the provided competitor title, channel notes, or strategy description. Only evaluate what the user provided—do not invent external analytics. Provide strengths, content gaps, 5 improved title ideas, 4 thumbnail differentiation suggestions, and 5 action plan steps.',
    'trend-radar':
      'Propose 6 timely evergreen/seasonal content angles tailored to the niche and platform. Do NOT fabricate real-time trend statistics or search spikes; in dataSourceNotice explain clearly that real-time trend verification should use Google Trends, TikTok Creative Center, or YouTube Inspiration.',
  };

  return {
    system,
    prompt: `${taskInstructions[tool] || 'Generate practical creator output.'}\n\n${ctx}`,
  };
}

function resolveCanonicalBase(req: Request): string {
  const store = loadStore();
  if (store.siteSettings.canonicalUrl && isSafeHttpUrl(store.siteSettings.canonicalUrl)) {
    return store.siteSettings.canonicalUrl.replace(/\/+$/, '');
  }
  if (process.env.APP_URL && isSafeHttpUrl(process.env.APP_URL)) {
    return process.env.APP_URL.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/+$/, '');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  // Serve uploaded ad banners safely from ./data/uploads
  app.get('/uploads/:filename', (req, res) => {
    const rawName = req.params.filename || '';
    if (!/^[a-zA-Z0-9_-]+\.(png|jpg|jpeg|webp|gif)$/.test(rawName)) {
      res.status(400).send('Invalid filename');
      return;
    }
    const resolved = path.resolve(UPLOADS_DIR, rawName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).send('Forbidden');
      return;
    }
    if (!fs.existsSync(resolved)) {
      res.status(404).send('Not found');
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // Dynamic ads.txt
  app.get('/ads.txt', (_req, res) => {
    const store = loadStore();
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(store.adsense.adsTxt || '# ads.txt belum dikonfigurasi\n');
  });

  // Dynamic robots.txt
  app.get('/robots.txt', (req, res) => {
    const base = resolveCanonicalBase(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${base}/sitemap.xml\n`);
  });

  // Dynamic sitemap.xml
  app.get('/sitemap.xml', (req, res) => {
    const base = resolveCanonicalBase(req);
    const urls = [
      '/',
      ...TOOL_SLUGS.map((s) => `/tools/${s}`),
      '/advertise',
      '/about',
      '/contact',
      '/privacy',
      '/terms',
    ];
    const lastmod = new Date().toISOString().slice(0, 10);
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${base}${u}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${u === '/' ? '1.0' : u.startsWith('/tools/') ? '0.9' : '0.6'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(xml);
  });

  // Public site configuration & active ads
  app.get('/api/public/config', (_req, res) => {
    const store = loadStore();
    const activeAds = store.directAds.filter(isAdCurrentlyLive).map((ad) => ({
      id: ad.id,
      advertiser: ad.advertiser,
      title: ad.title,
      imageUrl: isSafeImageSrc(ad.imageUrl) ? ad.imageUrl : '',
      targetUrl: isSafeHttpUrl(ad.targetUrl) ? ad.targetUrl : '',
      placement: ad.placement,
      startDate: ad.startDate,
      endDate: ad.endDate,
    }));
    res.json({
      siteSettings: store.siteSettings,
      adsense: {
        enabled: store.adsense.enabled,
        publisherId: store.adsense.publisherId,
        slots: store.adsense.slots,
      },
      activeAds,
      adPackages: store.adPackages.filter((p) => p.active),
      templates: store.templates,
      ai: {
        configured: isGeminiConfigured(),
        model: store.aiConfig.model,
        localFallbackEnabled: store.aiConfig.enableLocalFallback,
      },
    });
  });

  // Real usage tracking (no fake stats)
  app.post('/api/public/track-view', (req, res) => {
    const store = loadStore();
    const toolSlug = sanitizeText(req.body?.toolSlug, 64);
    store.stats.totalPageViews += 1;
    if (toolSlug && (TOOL_SLUGS as ReadonlyArray<string>).includes(toolSlug)) {
      store.stats.toolUsage[toolSlug] = (store.stats.toolUsage[toolSlug] || 0) + 1;
    }
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/public/track-local-run', (_req, res) => {
    const store = loadStore();
    store.stats.localFallbackCalls += 1;
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/public/ad-impression', (req, res) => {
    const id = sanitizeText(req.body?.adId, 64);
    if (!id) {
      res.status(400).json({ ok: false });
      return;
    }
    const store = loadStore();
    const ad = store.directAds.find((a) => a.id === id);
    if (ad) {
      ad.impressions += 1;
      saveStore(store);
    }
    res.json({ ok: true });
  });

  app.post('/api/public/ad-click', (req, res) => {
    const id = sanitizeText(req.body?.adId, 64);
    if (!id) {
      res.status(400).json({ ok: false });
      return;
    }
    const store = loadStore();
    const ad = store.directAds.find((a) => a.id === id);
    if (ad) {
      ad.clicks += 1;
      saveStore(store);
    }
    res.json({ ok: true });
  });

  // Public "Advertise With Us" inquiry submission
  app.post('/api/public/ad-inquiries', (req, res) => {
    const name = sanitizeText(req.body?.name, 120);
    const company = sanitizeText(req.body?.company, 140);
    const email = sanitizeText(req.body?.email, 160);
    const packageId = sanitizeText(req.body?.packageId, 80);
    const budget = sanitizeText(req.body?.budget, 80);
    const targetUrl = sanitizeText(req.body?.targetUrl, 300);
    const message = sanitizeText(req.body?.message, 1500);

    if (!name || !email || !email.includes('@')) {
      res.status(400).json({ ok: false, error: 'Nama dan email yang valid wajib diisi.' });
      return;
    }
    if (targetUrl && !isSafeHttpUrl(targetUrl)) {
      res.status(400).json({ ok: false, error: 'URL promosi harus diawali http:// atau https://.' });
      return;
    }

    const store = loadStore();
    const inquiry = {
      id: crypto.randomUUID(),
      name,
      company,
      email,
      packageId,
      budget,
      targetUrl,
      message,
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };
    store.adInquiries.unshift(inquiry);
    saveStore(store);
    res.status(201).json({ ok: true, id: inquiry.id });
  });

  // AI status endpoint
  app.get('/api/ai/status', (_req, res) => {
    const store = loadStore();
    res.json({
      configured: isGeminiConfigured(),
      model: store.aiConfig.model,
      localFallbackEnabled: store.aiConfig.enableLocalFallback,
    });
  });

  // AI unified generator endpoint
  app.post('/api/ai/generate', async (req, res) => {
    const tool = sanitizeText(req.body?.tool, 64);
    const topic = sanitizeText(req.body?.topic, 400);
    const niche = sanitizeText(req.body?.niche, 120);
    const platform = sanitizeText(req.body?.platform, 60);
    const language = req.body?.language === 'en' ? 'en' : 'id';
    const style = sanitizeText(req.body?.style, 80);
    const audience = sanitizeText(req.body?.audience, 160);
    const extra = sanitizeText(req.body?.extra, 2500);

    if (!topic || !tool) {
      res.status(400).json({ ok: false, error: 'Topik dan jenis tool wajib diisi.' });
      return;
    }

    const store = loadStore();
    const { system, prompt } = buildToolPrompt(tool, { topic, niche, platform, language, style, audience, extra });
    const schema = TOOL_SCHEMAS[tool];

    const result = await generateWithGemini({
      prompt,
      systemInstruction: system,
      model: store.aiConfig.model,
      jsonSchema: schema,
    });

    if (!result.ok) {
      res.status(result.code === 'NO_KEY' ? 503 : result.code === 'RATE_LIMIT' ? 429 : 502).json({
        ok: false,
        code: result.code,
        error: result.error,
        aiAvailable: false,
      });
      return;
    }

    store.stats.aiCalls += 1;
    if ((TOOL_SLUGS as ReadonlyArray<string>).includes(tool)) {
      store.stats.toolUsage[tool] = (store.stats.toolUsage[tool] || 0) + 1;
    }
    saveStore(store);

    res.json({
      ok: true,
      mode: 'ai',
      model: result.model,
      data: result.data,
      text: result.text,
    });
  });

  // AI multi-turn creator assistant chat
  app.post('/api/ai/chat', async (req, res) => {
    const rawMessages = Array.isArray(req.body?.messages) ? req.body.messages : [];
    const language = req.body?.language === 'en' ? 'en' : 'id';
    const messages: ChatMessage[] = rawMessages
      .filter((m: unknown) => m && typeof m === 'object')
      .map((m: { role?: unknown; content?: unknown }) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: sanitizeText(m.content, 2000),
      }))
      .filter((m: ChatMessage) => m.content.length > 0);

    if (messages.length === 0) {
      res.status(400).json({ ok: false, error: 'Pesan tidak boleh kosong.' });
      return;
    }

    const store = loadStore();
    const systemInstruction =
      language === 'en'
        ? `You are the Creator Studio AI Assistant, helping YouTubers, TikTokers, bloggers, affiliate marketers, and SMEs plan, write, edit, and optimize content. Be concise, practical, and honest—never fabricate real-time trend statistics or search volumes. ${store.aiConfig.customSystemNote}`
        : `Anda adalah Asisten Creator Studio AI yang membantu YouTuber, TikToker, blogger, affiliate marketer, dan UMKM merencanakan, menulis, dan mengoptimalkan konten. Jawab dalam Bahasa Indonesia yang ringkas, praktis, dan jujur—jangan pernah mengarang statistik tren atau volume pencarian palsu. ${store.aiConfig.customSystemNote}`;

    const result = await chatWithGemini(messages, systemInstruction, store.aiConfig.model);
    if (!result.ok) {
      res.status(result.code === 'NO_KEY' ? 503 : result.code === 'RATE_LIMIT' ? 429 : 502).json({
        ok: false,
        code: result.code,
        error: result.error,
        aiAvailable: false,
      });
      return;
    }

    store.stats.aiCalls += 1;
    store.stats.toolUsage['ai-assistant'] = (store.stats.toolUsage['ai-assistant'] || 0) + 1;
    saveStore(store);

    res.json({
      ok: true,
      mode: 'ai',
      model: result.model,
      reply: result.text,
    });
  });

  // ===== ADMIN AUTH ROUTES =====
  app.get('/api/admin/status', (_req, res) => {
    const envSet = getEnvAdminPassword().length > 0;
    const configured = isAdminConfigured();
    res.json({
      configured,
      setupRequired: !configured,
      envManaged: envSet,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    if (isAdminConfigured()) {
      res.status(409).json({ ok: false, error: 'Password admin sudah dikonfigurasi. Gunakan formulir login.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ ok: false, error: 'Password admin harus antara 8 hingga 128 karakter.' });
      return;
    }
    const store = loadStore();
    const { hash, salt } = hashPassword(password);
    store.admin = {
      passwordHash: hash,
      salt,
      createdAt: new Date().toISOString(),
    };
    saveStore(store);
    const token = signAdminToken();
    res.status(201).json({ ok: true, token });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ ok: false, error: 'Password wajib diisi.' });
      return;
    }
    const envPass = getEnvAdminPassword();
    if (envPass) {
      if (!safeTimingEqualsString(password, envPass)) {
        res.status(401).json({ ok: false, error: 'Password admin salah.' });
        return;
      }
      res.json({ ok: true, token: signAdminToken() });
      return;
    }

    const store = loadStore();
    if (!store.admin.passwordHash || !store.admin.salt) {
      res.status(409).json({ ok: false, error: 'Setup admin pertama kali diperlukan.' });
      return;
    }
    if (!verifyPassword(password, store.admin.passwordHash, store.admin.salt)) {
      res.status(401).json({ ok: false, error: 'Password admin salah.' });
      return;
    }
    res.json({ ok: true, token: signAdminToken() });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = getBearerToken(req);
    if (token) revokedTokens.add(token);
    res.json({ ok: true });
  });

  // ===== PROTECTED ADMIN ROUTES =====
  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    const store = loadStore();
    const directRevenue = store.directAds.reduce((sum, ad) => sum + (Number(ad.priceIdr) || 0), 0);
    const totalImpressions = store.directAds.reduce((sum, ad) => sum + (Number(ad.impressions) || 0), 0);
    const totalClicks = store.directAds.reduce((sum, ad) => sum + (Number(ad.clicks) || 0), 0);

    res.json({
      ok: true,
      summary: {
        directRevenue,
        totalImpressions,
        totalClicks,
        activeCampaigns: store.directAds.filter((a) => a.status === 'active').length,
        newInquiries: store.adInquiries.filter((i) => i.status === 'new').length,
      },
      siteSettings: store.siteSettings,
      aiConfig: store.aiConfig,
      aiConfigured: isGeminiConfigured(),
      adsense: store.adsense,
      directAds: store.directAds,
      adPackages: store.adPackages,
      adInquiries: store.adInquiries,
      templates: store.templates,
      stats: store.stats,
    });
  });

  app.put('/api/admin/site-settings', requireAdmin, (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const canonicalUrl = sanitizeText(b.canonicalUrl, 250);
    if (canonicalUrl && !isSafeHttpUrl(canonicalUrl)) {
      res.status(400).json({ ok: false, error: 'Canonical URL harus diawali http:// atau https://.' });
      return;
    }
    store.siteSettings = {
      siteName: sanitizeText(b.siteName, 80) || store.siteSettings.siteName,
      taglineId: sanitizeText(b.taglineId, 240),
      taglineEn: sanitizeText(b.taglineEn, 240),
      defaultLanguage: b.defaultLanguage === 'en' ? 'en' : 'id',
      contactEmail: sanitizeText(b.contactEmail, 120),
      canonicalUrl,
      socialYoutube: sanitizeText(b.socialYoutube, 200),
      socialInstagram: sanitizeText(b.socialInstagram, 200),
      socialTiktok: sanitizeText(b.socialTiktok, 200),
      maintenanceNote: sanitizeText(b.maintenanceNote, 240),
    };
    saveStore(store);
    res.json({ ok: true, siteSettings: store.siteSettings });
  });

  app.put('/api/admin/ai-config', requireAdmin, (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const model: AiConfig['model'] = (ALLOWED_MODELS as ReadonlyArray<string>).includes(b.model)
      ? b.model
      : 'gemini-helium';
    store.aiConfig = {
      model,
      enableLocalFallback: Boolean(b.enableLocalFallback),
      defaultStyle: sanitizeText(b.defaultStyle, 60) || 'engaging',
      customSystemNote: sanitizeText(b.customSystemNote, 600),
    };
    saveStore(store);
    res.json({ ok: true, aiConfig: store.aiConfig });
  });

  app.put('/api/admin/adsense', requireAdmin, (req, res) => {
    const store = loadStore();
    const b = req.body || {};
    const publisherId = sanitizeText(b.publisherId, 60);
    if (publisherId && !/^(ca-)?pub-\d{10,20}$/.test(publisherId)) {
      res.status(400).json({ ok: false, error: 'Format Publisher ID tidak valid (contoh: ca-pub-1234567890123456).' });
      return;
    }
    store.adsense = {
      enabled: Boolean(b.enabled),
      publisherId,
      adsTxt: sanitizeText(b.adsTxt, 5000),
      slots: {
        header: sanitizeText(b.slots?.header, 40),
        sidebar: sanitizeText(b.slots?.sidebar, 40),
        toolBottom: sanitizeText(b.slots?.toolBottom, 40),
        inFeed: sanitizeText(b.slots?.inFeed, 40),
        footer: sanitizeText(b.slots?.footer, 40),
      },
    };
    saveStore(store);
    res.json({ ok: true, adsense: store.adsense });
  });

  app.post('/api/admin/upload-banner', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ ok: false, error: 'Format gambar harus PNG, JPG, WebP, atau GIF.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) {
      res.status(400).json({ ok: false, error: 'Ukuran banner maksimal 2 MB.' });
      return;
    }
    const filename = `banner-${crypto.randomUUID()}.${ext}`;
    const resolved = path.resolve(UPLOADS_DIR, filename);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ ok: false, error: 'Forbidden path.' });
      return;
    }
    fs.writeFileSync(resolved, buffer);
    res.status(201).json({ ok: true, imageUrl: `/uploads/${filename}` });
  });

  app.post('/api/admin/direct-ads', requireAdmin, (req, res) => {
    const b = req.body || {};
    const advertiser = sanitizeText(b.advertiser, 120);
    const title = sanitizeText(b.title, 120);
    const imageUrl = sanitizeText(b.imageUrl, 400);
    const targetUrl = sanitizeText(b.targetUrl, 400);
    const placement: AdPlacement = VALID_PLACEMENTS.includes(b.placement) ? b.placement : 'header';
    const status: AdStatus = VALID_STATUSES.includes(b.status) ? b.status : 'active';
    const startDate = sanitizeText(b.startDate, 20);
    const endDate = sanitizeText(b.endDate, 20);
    const priceIdr = Math.max(0, Math.min(1_000_000_000, Number(b.priceIdr) || 0));

    if (!advertiser || !title) {
      res.status(400).json({ ok: false, error: 'Nama pengiklan dan judul campaign wajib diisi.' });
      return;
    }
    if (!isSafeHttpUrl(targetUrl)) {
      res.status(400).json({ ok: false, error: 'URL pengiklan harus diawali http:// atau https://.' });
      return;
    }
    if (imageUrl && !isSafeImageSrc(imageUrl)) {
      res.status(400).json({ ok: false, error: 'URL gambar banner tidak valid.' });
      return;
    }

    const store = loadStore();
    const ad: DirectAd = {
      id: crypto.randomUUID(),
      advertiser,
      title,
      imageUrl,
      targetUrl,
      placement,
      startDate,
      endDate,
      status,
      priceIdr,
      impressions: 0,
      clicks: 0,
      createdAt: new Date().toISOString(),
    };
    store.directAds.unshift(ad);
    saveStore(store);
    res.status(201).json({ ok: true, ad });
  });

  app.put('/api/admin/direct-ads/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const ad = store.directAds.find((a) => a.id === req.params.id);
    if (!ad) {
      res.status(404).json({ ok: false, error: 'Campaign tidak ditemukan.' });
      return;
    }
    const b = req.body || {};
    if (b.advertiser !== undefined) ad.advertiser = sanitizeText(b.advertiser, 120) || ad.advertiser;
    if (b.title !== undefined) ad.title = sanitizeText(b.title, 120) || ad.title;
    if (b.imageUrl !== undefined) {
      const img = sanitizeText(b.imageUrl, 400);
      if (img && !isSafeImageSrc(img)) {
        res.status(400).json({ ok: false, error: 'URL gambar tidak valid.' });
        return;
      }
      ad.imageUrl = img;
    }
    if (b.targetUrl !== undefined) {
      const url = sanitizeText(b.targetUrl, 400);
      if (!isSafeHttpUrl(url)) {
        res.status(400).json({ ok: false, error: 'URL tujuan tidak valid.' });
        return;
      }
      ad.targetUrl = url;
    }
    if (VALID_PLACEMENTS.includes(b.placement)) ad.placement = b.placement;
    if (VALID_STATUSES.includes(b.status)) ad.status = b.status;
    if (b.startDate !== undefined) ad.startDate = sanitizeText(b.startDate, 20);
    if (b.endDate !== undefined) ad.endDate = sanitizeText(b.endDate, 20);
    if (b.priceIdr !== undefined) ad.priceIdr = Math.max(0, Math.min(1_000_000_000, Number(b.priceIdr) || 0));
    saveStore(store);
    res.json({ ok: true, ad });
  });

  app.delete('/api/admin/direct-ads/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    store.directAds = store.directAds.filter((a) => a.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.put('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    const inquiry = store.adInquiries.find((i) => i.id === req.params.id);
    if (!inquiry) {
      res.status(404).json({ ok: false, error: 'Permintaan tidak ditemukan.' });
      return;
    }
    const status = req.body?.status;
    if (['new', 'reviewed', 'approved', 'rejected'].includes(status)) {
      inquiry.status = status;
    }
    saveStore(store);
    res.json({ ok: true, inquiry });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    store.adInquiries = store.adInquiries.filter((i) => i.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/packages', requireAdmin, (req, res) => {
    const b = req.body || {};
    const name = sanitizeText(b.name, 100);
    if (!name) {
      res.status(400).json({ ok: false, error: 'Nama paket wajib diisi.' });
      return;
    }
    const store = loadStore();
    const pkg = {
      id: sanitizeId(b.id),
      name,
      placement: (VALID_PLACEMENTS.includes(b.placement) ? b.placement : 'header') as AdPlacement,
      durationDays: Math.max(1, Math.min(365, Number(b.durationDays) || 30)),
      priceIdr: Math.max(0, Math.min(1_000_000_000, Number(b.priceIdr) || 0)),
      descriptionId: sanitizeText(b.descriptionId, 300),
      descriptionEn: sanitizeText(b.descriptionEn, 300),
      active: b.active !== false,
    };
    store.adPackages.push(pkg);
    saveStore(store);
    res.status(201).json({ ok: true, package: pkg });
  });

  app.delete('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    store.adPackages = store.adPackages.filter((p) => p.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/admin/templates', requireAdmin, (req, res) => {
    const b = req.body || {};
    const title = sanitizeText(b.title, 120);
    const content = sanitizeText(b.content, 4000);
    if (!title || !content) {
      res.status(400).json({ ok: false, error: 'Judul dan isi template wajib diisi.' });
      return;
    }
    const store = loadStore();
    const tpl = {
      id: crypto.randomUUID(),
      title,
      toolSlug: sanitizeText(b.toolSlug, 64) || 'script-writer',
      platform: sanitizeText(b.platform, 40) || 'YouTube',
      niche: sanitizeText(b.niche, 80) || 'Umum',
      language: (b.language === 'en' ? 'en' : 'id') as 'id' | 'en',
      content,
      createdAt: new Date().toISOString(),
    };
    store.templates.unshift(tpl);
    saveStore(store);
    res.status(201).json({ ok: true, template: tpl });
  });

  app.delete('/api/admin/templates/:id', requireAdmin, (req, res) => {
    const store = loadStore();
    store.templates = store.templates.filter((t) => t.id !== req.params.id);
    saveStore(store);
    res.json({ ok: true });
  });

  // Mount Vite middleware in dev, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ ok: false, error: 'Endpoint tidak ditemukan.' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Creator Studio AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
