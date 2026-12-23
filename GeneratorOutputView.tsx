import React from 'react';
import { Copy, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { copyToClipboard } from '../../lib/api';

function SectionBlock({
  title,
  copyText,
  children,
}: {
  title: string;
  copyText?: string;
  children: React.ReactNode;
}) {
  const { notify, t } = useApp();
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
        {copyText && (
          <button
            type="button"
            onClick={async () => {
              const ok = await copyToClipboard(copyText);
              notify(ok ? t('Disalin ke clipboard.', 'Copied to clipboard.') : t('Gagal menyalin.', 'Copy failed.'), ok ? 'success' : 'error');
            }}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Copy className="w-3 h-3" />
            <span>{t('Salin', 'Copy')}</span>
          </button>
        )}
      </div>
      {children}
    </div>
  );
}

export function formatOutputAsPlainText(toolSlug: string, data: Record<string, unknown>): string {
  const lines: string[] = [`# ${toolSlug}`, ''];
  Object.entries(data).forEach(([key, val]) => {
    lines.push(`## ${key}`);
    if (Array.isArray(val)) {
      val.forEach((item, i) => {
        if (typeof item === 'string') {
          lines.push(`- ${item}`);
        } else if (item && typeof item === 'object') {
          lines.push(`${i + 1}. ${Object.entries(item as Record<string, unknown>).map(([k, v]) => `${k}: ${String(v)}`).join(' | ')}`);
        }
      });
    } else if (val && typeof val === 'object') {
      Object.entries(val as Record<string, unknown>).forEach(([k, v]) => {
        lines.push(`- ${k}: ${String(v)}`);
      });
    } else {
      lines.push(String(val ?? ''));
    }
    lines.push('');
  });
  return lines.join('\n').trim();
}

export const GeneratorOutputView: React.FC<{ toolSlug: string; data: Record<string, unknown> }> = ({ toolSlug, data }) => {
  const { t } = useApp();

  if (toolSlug === 'content-generator') {
    const titles = (data.titles as string[]) || [];
    const hooks = (data.hooks as string[]) || [];
    const description = String(data.description || '');
    const caption = String(data.caption || '');
    const hashtags = (data.hashtags as string[]) || [];
    const keywords = (data.keywords as string[]) || [];
    const scriptOutline = (data.scriptOutline as string[]) || [];
    const cta = (data.cta as string[]) || [];
    const thumb = (data.thumbnailConcept as Record<string, string>) || {};

    return (
      <div className="space-y-4">
        <SectionBlock title={t('Judul Rekomendasi', 'Recommended Titles')} copyText={titles.join('\n')}>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
            {titles.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </SectionBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionBlock title="Hooks" copyText={hooks.join('\n')}>
            <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
              {hooks.map((item, i) => <li key={i}>{item}</li>)}
            </ul>
          </SectionBlock>
          <SectionBlock title={t('Konsep Thumbnail', 'Thumbnail Concept')} copyText={Object.values(thumb).join('\n')}>
            <dl className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <div><dt className="font-semibold text-slate-900 dark:text-slate-100 inline">{t('Teks Utama: ', 'Headline: ')}</dt><dd className="inline">{thumb.headline}</dd></div>
              <div><dt className="font-semibold text-slate-900 dark:text-slate-100 inline">{t('Visual: ', 'Scene: ')}</dt><dd className="inline">{thumb.visualScene}</dd></div>
              <div><dt className="font-semibold text-slate-900 dark:text-slate-100 inline">{t('Nuansa Warna: ', 'Color Mood: ')}</dt><dd className="inline">{thumb.colorMood}</dd></div>
              <div><dt className="font-semibold text-slate-900 dark:text-slate-100 inline">{t('Komposisi: ', 'Composition: ')}</dt><dd className="inline">{thumb.composition}</dd></div>
            </dl>
          </SectionBlock>
        </div>
        <SectionBlock title={t('Deskripsi SEO', 'SEO Description')} copyText={description}>
          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">{description}</p>
        </SectionBlock>
        <SectionBlock title="Caption" copyText={caption}>
          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">{caption}</p>
        </SectionBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionBlock title="Hashtags" copyText={hashtags.join(' ')}>
            <p className="text-xs text-indigo-600 dark:text-cyan-400 leading-relaxed">{hashtags.join(' ')}</p>
          </SectionBlock>
          <SectionBlock title="Keywords" copyText={keywords.join(', ')}>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{keywords.join(' · ')}</p>
          </SectionBlock>
        </div>
        <SectionBlock title={t('Kerangka Script', 'Script Outline')} copyText={scriptOutline.join('\n')}>
          <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
            {scriptOutline.map((item, i) => <li key={i}>{item}</li>)}
          </ol>
        </SectionBlock>
        <SectionBlock title="Call to Action (CTA)" copyText={cta.join('\n')}>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
            {cta.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </SectionBlock>
      </div>
    );
  }

  if (toolSlug === 'seo-title') {
    const titles = (data.titles as Array<{ text: string; angle: string; charCount: number; tip: string }>) || [];
    const recommendations = (data.recommendations as string[]) || [];
    return (
      <div className="space-y-4">
        <SectionBlock title={t('Variasi Judul SEO', 'SEO Title Variations')} copyText={titles.map((x) => x.text).join('\n')}>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {titles.map((item, i) => (
              <div key={i} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{item.text}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.angle} · <span className="font-mono tabular-nums">{item.charCount || item.text.length}</span> {t('karakter', 'chars')} · {item.tip}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </SectionBlock>
        <SectionBlock title={t('Rekomendasi Optimasi', 'Optimization Recommendations')} copyText={recommendations.join('\n')}>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
            {recommendations.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </SectionBlock>
      </div>
    );
  }

  if (toolSlug === 'hashtag-generator') {
    const groups = [
      { label: t('Umum', 'General'), items: (data.general as string[]) || [] },
      { label: 'Niche', items: (data.niche as string[]) || [] },
      { label: t('Lokal & Komunitas', 'Local & Community'), items: (data.local as string[]) || [] },
      { label: 'Brand', items: (data.brand as string[]) || [] },
    ];
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map((g) => (
            <SectionBlock key={g.label} title={g.label} copyText={g.items.join(' ')}>
              <p className="text-xs text-indigo-600 dark:text-cyan-400 leading-relaxed">{g.items.join(' ')}</p>
            </SectionBlock>
          ))}
        </div>
        {Boolean(data.strategyTip) && (
          <SectionBlock title={t('Strategi Penggunaan', 'Usage Tip')}>
            <p className="text-sm text-slate-700 dark:text-slate-300">{String(data.strategyTip)}</p>
          </SectionBlock>
        )}
      </div>
    );
  }

  if (toolSlug === 'keyword-research') {
    const primary = (data.primaryKeywords as string[]) || [];
    const longTail = (data.longTailKeywords as string[]) || [];
    const intents = (data.searchIntents as Array<{ keyword: string; intent: string; contentAngle: string }>) || [];
    const questions = (data.questions as string[]) || [];
    return (
      <div className="space-y-4">
        {Boolean(data.dataNote) && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
            {String(data.dataNote)}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionBlock title={t('Keyword Utama', 'Primary Keywords')} copyText={primary.join('\n')}>
            <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
              {primary.map((k, i) => <li key={i}>{k}</li>)}
            </ul>
          </SectionBlock>
          <SectionBlock title="Long-Tail Keywords" copyText={longTail.join('\n')}>
            <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
              {longTail.map((k, i) => <li key={i}>{k}</li>)}
            </ul>
          </SectionBlock>
        </div>
        <SectionBlock title={t('Pemetaan Search Intent', 'Search Intent Mapping')}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Keyword</th>
                  <th className="py-2 pr-3 font-medium">Intent</th>
                  <th className="py-2 font-medium">{t('Sudut Konten', 'Content Angle')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {intents.map((row, i) => (
                  <tr key={i}>
                    <td className="py-2 pr-3 font-medium text-slate-900 dark:text-slate-100">{row.keyword}</td>
                    <td className="py-2 pr-3 text-slate-600 dark:text-slate-400">{row.intent}</td>
                    <td className="py-2 text-slate-600 dark:text-slate-300">{row.contentAngle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionBlock>
        <SectionBlock title={t('Pertanyaan Terkait', 'Related Questions')} copyText={questions.join('\n')}>
          <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
            {questions.map((q, i) => <li key={i}>{q}</li>)}
          </ul>
        </SectionBlock>
      </div>
    );
  }

  if (toolSlug === 'youtube-description') {
    const timestamps = (data.timestamps as string[]) || [];
    const tags = (data.tags as string[]) || [];
    return (
      <div className="space-y-4">
        <SectionBlock title={t('Deskripsi Video', 'Video Description')} copyText={String(data.description || '')}>
          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">{String(data.description || '')}</p>
        </SectionBlock>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionBlock title="Timestamps / Chapters" copyText={timestamps.join('\n')}>
            <ul className="space-y-1 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
              {timestamps.map((ts, i) => <li key={i}>{ts}</li>)}
            </ul>
          </SectionBlock>
          <SectionBlock title="Tags" copyText={tags.join(', ')}>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{tags.join(', ')}</p>
          </SectionBlock>
        </div>
        <SectionBlock title="Call to Action" copyText={String(data.cta || '')}>
          <p className="text-sm text-slate-700 dark:text-slate-300">{String(data.cta || '')}</p>
        </SectionBlock>
        <SectionBlock title={t('Komentar Pin', 'Pinned Comment')} copyText={String(data.pinnedComment || '')}>
          <p className="text-sm text-slate-700 dark:text-slate-300">{String(data.pinnedComment || '')}</p>
        </SectionBlock>
      </div>
    );
  }

  if (toolSlug === 'script-writer') {
    const sections = (data.sections as Array<{ timecode: string; heading: string; visual: string; voiceOver: string; onScreenText: string }>) || [];
    return (
      <div className="space-y-4">
        <SectionBlock title={String(data.title || 'Script')} copyText={String(data.fullVoiceOver || '')}>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('Format', 'Format')}: {String(data.format || '-')} · {t('Hook', 'Hook')}: {String(data.openingHook || '')}
          </p>
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-medium">Time</th>
                  <th className="py-2 pr-3 font-medium">{t('Visual / Storyboard', 'Visual / Storyboard')}</th>
                  <th className="py-2 pr-3 font-medium">Voice-Over</th>
                  <th className="py-2 font-medium">{t('Teks Layar', 'On-Screen')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 align-top">
                {sections.map((s, i) => (
                  <tr key={i}>
                    <td className="py-2.5 pr-3 font-mono tabular-nums whitespace-nowrap text-slate-500">{s.timecode}</td>
                    <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-slate-900 dark:text-slate-100 block">{s.heading}</span>
                      {s.visual}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">{s.voiceOver}</td>
                    <td className="py-2.5 text-indigo-600 dark:text-cyan-400 font-medium">{s.onScreenText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionBlock>
        <SectionBlock title={t('Naskah Voice-Over Lengkap', 'Full Voice-Over Text')} copyText={String(data.fullVoiceOver || '')}>
          <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">{String(data.fullVoiceOver || '')}</p>
        </SectionBlock>
      </div>
    );
  }

  if (toolSlug === 'trend-radar') {
    const angles = (data.angles as Array<{ topic: string; angle: string; platformFit: string; urgencyNote: string }>) || [];
    return (
      <div className="space-y-4">
        {Boolean(data.dataSourceNotice) && (
          <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
            {String(data.dataSourceNotice)}
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {angles.map((a, i) => (
            <SectionBlock key={i} title={a.topic} copyText={`${a.topic}\n${a.angle}`}>
              <p className="text-sm text-slate-700 dark:text-slate-300">{a.angle}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{a.platformFit} · {a.urgencyNote}</p>
            </SectionBlock>
          ))}
        </div>
        <SectionBlock title={t('Sumber Data Tren Resmi', 'Official Trend Sources')}>
          <div className="flex flex-wrap gap-3 text-xs">
            {[
              { label: 'Google Trends', url: 'https://trends.google.com/trends/' },
              { label: 'TikTok Creative Center', url: 'https://ads.tiktok.com/business/creativecenter/inspiration/popular/hashtag/pc/en' },
              { label: 'YouTube Studio Inspiration', url: 'https://studio.youtube.com/' },
              { label: 'Pinterest Trends', url: 'https://trends.pinterest.com/' },
            ].map((src) => (
              <a
                key={src.label}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-indigo-600 dark:text-cyan-400 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <span>{src.label}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </SectionBlock>
      </div>
    );
  }

  if (toolSlug === 'visual-prompt') {
    const prompts = (data.prompts as Array<{ label: string; promptId: string; promptEn: string; negativePrompt: string; aspectRatio: string }>) || [];
    return (
      <div className="grid grid-cols-1 gap-4">
        {prompts.map((p, i) => (
          <SectionBlock key={i} title={`${p.label} (${p.aspectRatio})`} copyText={p.promptEn}>
            <div className="space-y-2 text-xs">
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-100 block mb-0.5">Bahasa Indonesia</span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{p.promptId}</p>
              </div>
              <div>
                <span className="font-semibold text-slate-900 dark:text-slate-100 block mb-0.5">English Prompt</span>
                <p className="text-slate-700 dark:text-slate-300 font-mono leading-relaxed">{p.promptEn}</p>
              </div>
              <div>
                <span className="font-semibold text-slate-500 dark:text-slate-400 inline">Negative Prompt: </span>
                <span className="text-slate-500 dark:text-slate-400">{p.negativePrompt}</span>
              </div>
            </div>
          </SectionBlock>
        ))}
      </div>
    );
  }

  // Generic structured rendering for ideas, captions, affiliate, article, repurposing, competitor
  return (
    <div className="space-y-4">
      {Object.entries(data).map(([key, value]) => {
        const prettyKey = key
          .replace(/([A-Z])/g, ' $1')
          .replace(/^./, (c) => c.toUpperCase());

        if (typeof value === 'string') {
          return (
            <SectionBlock key={key} title={prettyKey} copyText={value}>
              <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">{value}</p>
            </SectionBlock>
          );
        }

        if (Array.isArray(value)) {
          const allStrings = value.every((v) => typeof v === 'string');
          if (allStrings) {
            return (
              <SectionBlock key={key} title={prettyKey} copyText={(value as string[]).join('\n')}>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc list-inside">
                  {(value as string[]).map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              </SectionBlock>
            );
          }

          return (
            <div key={key} className="space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">{prettyKey}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {value.map((obj, idx) => {
                  const rec = (obj && typeof obj === 'object' ? obj : {}) as Record<string, unknown>;
                  const titleVal = String(rec.title || rec.style || rec.question || rec.label || `#${idx + 1}`);
                  const bodyText = Object.entries(rec)
                    .filter(([k]) => k !== 'title' && k !== 'style' && k !== 'question' && k !== 'label')
                    .map(([k, v]) => `${k}: ${String(v)}`)
                    .join('\n');
                  return (
                    <SectionBlock key={idx} title={titleVal} copyText={`${titleVal}\n${bodyText}`}>
                      <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {Object.entries(rec)
                          .filter(([k]) => k !== 'title' && k !== 'style' && k !== 'question' && k !== 'label')
                          .map(([k, v]) => (
                            <p key={k} className="leading-relaxed">
                              <span className="font-semibold text-slate-900 dark:text-slate-100 capitalize">{k}: </span>
                              {String(v)}
                            </p>
                          ))}
                      </div>
                    </SectionBlock>
                  );
                })}
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};
