import React, { useEffect, useState } from 'react';
import {
  Copy,
  Download,
  Edit3,
  Eye,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
  Star,
  Cpu,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { callAiGenerate, copyToClipboard, downloadTextFile, trackLocalRun } from '../../lib/api';
import { generateLocalOutput } from '../../lib/localGenerator';
import { CONTENT_STYLES, PLATFORMS, TOOLS, type ToolMeta } from '../../lib/tools';
import { AdSlot } from '../AdSlot';
import { SEOHead } from '../SEOHead';
import { formatOutputAsPlainText, GeneratorOutputView } from './GeneratorOutputView';

export const GeneratorWorkbench: React.FC<{ tool: ToolMeta }> = ({ tool }) => {
  const {
    lang,
    t,
    favorites,
    toggleFavorite,
    markToolVisited,
    recordHistory,
    addProject,
    publicConfig,
    notify,
  } = useApp();

  const [topic, setTopic] = useState('');
  const [niche, setNiche] = useState('');
  const [platform, setPlatform] = useState<string>('YouTube');
  const [outputLang, setOutputLang] = useState<'id' | 'en'>(lang);
  const [style, setStyle] = useState<string>('engaging');
  const [audience, setAudience] = useState('');
  const [extra, setExtra] = useState('');

  const [loading, setLoading] = useState(false);
  const [resultMode, setResultMode] = useState<'ai' | 'local' | null>(null);
  const [resultData, setResultData] = useState<Record<string, unknown> | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState('');

  const aiConfigured = Boolean(publicConfig?.ai.configured);
  const isFav = favorites.includes(tool.slug);
  const matchingTemplates = (publicConfig?.templates || []).filter((tpl) => tpl.toolSlug === tool.slug);
  const relatedTools = TOOLS.filter((x) => x.category === tool.category && x.slug !== tool.slug).slice(0, 4);

  useEffect(() => {
    markToolVisited(tool.slug);
    setResultData(null);
    setResultMode(null);
    setErrorMsg('');
    setEditing(false);
  }, [tool.slug, markToolVisited]);

  useEffect(() => {
    setOutputLang(lang);
  }, [lang]);

  const runLocal = () => {
    if (!topic.trim()) {
      setErrorMsg(t('Isi topik terlebih dahulu.', 'Please enter a topic first.'));
      return;
    }
    setErrorMsg('');
    const out = generateLocalOutput(tool.slug, {
      topic,
      niche,
      platform,
      language: outputLang,
      style,
      audience,
      extra,
    });
    setResultData(out);
    setResultMode('local');
    setEditing(false);
    setEditDraft(formatOutputAsPlainText(tool.slug, out));
    recordHistory(tool.slug, topic.trim(), platform, 'local');
    trackLocalRun();
    notify(t('Hasil lokal berhasil dibuat.', 'Local draft generated.'), 'info');
  };

  const runAi = async () => {
    if (!topic.trim()) {
      setErrorMsg(t('Isi topik terlebih dahulu.', 'Please enter a topic first.'));
      return;
    }
    setErrorMsg('');
    setLoading(true);
    const res = await callAiGenerate<Record<string, unknown>>({
      tool: tool.slug,
      topic: topic.trim(),
      niche: niche.trim(),
      platform,
      language: outputLang,
      style,
      audience: audience.trim(),
      extra: extra.trim(),
    });
    setLoading(false);

    if (res.ok && res.data && typeof res.data === 'object') {
      setResultData(res.data);
      setResultMode('ai');
      setEditing(false);
      setEditDraft(formatOutputAsPlainText(tool.slug, res.data));
      recordHistory(tool.slug, topic.trim(), platform, 'ai');
      notify(t('Hasil Gemini AI siap digunakan.', 'Gemini AI result ready.'), 'success');
    } else {
      setErrorMsg(
        res.error ||
          t(
            'Gemini AI tidak tersedia saat ini. Klik "Mode Lokal" untuk membuat draf tanpa koneksi AI.',
            'Gemini AI is currently unavailable. Click "Local Mode" to generate a draft offline.'
          )
      );
    }
  };

  const handleSave = async () => {
    if (!resultData) return;
    await addProject({
      toolSlug: tool.slug,
      title: topic.trim() || t(tool.nameId, tool.nameEn),
      platform,
      niche: niche.trim() || t('Umum', 'General'),
      language: outputLang,
      mode: resultMode || 'local',
      payload: editing ? { editedText: editDraft } : resultData,
    });
    notify(t('Proyek disimpan ke Content Library (lokal).', 'Saved to local Content Library.'), 'success');
  };

  const handleCopyAll = async () => {
    if (!resultData) return;
    const text = editing ? editDraft : formatOutputAsPlainText(tool.slug, resultData);
    const ok = await copyToClipboard(text);
    notify(ok ? t('Semua hasil disalin.', 'All output copied.') : t('Gagal menyalin.', 'Copy failed.'), ok ? 'success' : 'error');
  };

  const handleExport = (format: 'txt' | 'json') => {
    if (!resultData) return;
    const slug = (topic.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32) || tool.slug);
    if (format === 'json') {
      downloadTextFile(`${slug}.json`, JSON.stringify(resultData, null, 2), 'application/json;charset=utf-8');
    } else {
      const text = editing ? editDraft : formatOutputAsPlainText(tool.slug, resultData);
      downloadTextFile(`${slug}.txt`, text);
    }
    notify(t('File berhasil diekspor.', 'File exported.'), 'success');
  };

  const needsExtra = tool.slug === 'competitor-analysis' || tool.slug === 'content-repurposing' || tool.slug === 'affiliate-studio';

  return (
    <div className="space-y-6">
      <SEOHead
        title={`${t(tool.nameId, tool.nameEn)} — Creator Studio AI`}
        description={t(tool.seoDescId, tool.seoDescEn)}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {t(tool.nameId, tool.nameEn)}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t(tool.shortId, tool.shortEn)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {aiConfigured
              ? t('Gemini AI tersambung · Mode Lokal juga tersedia', 'Gemini AI connected · Local Mode also available')
              : t('Gemini API belum aktif di server · Mode Lokal siap dipakai tanpa login', 'Gemini API not configured on server · Local Mode ready without sign-up')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleFavorite(tool.slug)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isFav
              ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Star className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
          <span>{isFav ? t('Difavoritkan', 'Favorited') : t('Favorit', 'Favorite')}</span>
        </button>
      </div>

      {/* Form */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t('Topik / Produk / Ide Utama', 'Topic / Product / Main Idea')} *
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={t(
                'Contoh: Tips foto produk UMKM pakai HP agar terlihat profesional',
                'Example: How to shoot clean product photos using a smartphone'
              )}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t('Platform Konten', 'Platform')}
            </label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Niche
            </label>
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder={t('Contoh: Kuliner UMKM, Teknologi, Edukasi', 'Example: Tech, Coffee SME, Education')}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {t('Gaya Konten', 'Content Style')}
            </label>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            >
              {CONTENT_STYLES.map((s) => (
                <option key={s.id} value={s.id}>{t(s.labelId, s.labelEn)}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('Bahasa Output', 'Output Language')}
              </label>
              <select
                value={outputLang}
                onChange={(e) => setOutputLang(e.target.value as 'id' | 'en')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="id">Indonesia</option>
                <option value="en">English</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('Target Audiens', 'Audience')}
              </label>
              <input
                type="text"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                placeholder={t('Pemula / UMKM', 'Beginners')}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {needsExtra
                ? t('Catatan / Konten Sumber / Data Kompetitor', 'Source Content / Competitor Notes')
                : t('Catatan Tambahan (Opsional)', 'Extra Notes (Optional)')}
            </label>
            <textarea
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              rows={needsExtra ? 4 : 2}
              placeholder={
                tool.slug === 'competitor-analysis'
                  ? t('Tempel judul, konsep thumbnail, atau poin strategi kompetitor yang ingin dievaluasi...', 'Paste competitor titles, thumbnail concepts, or strategy notes to evaluate...')
                  : t('Tambahkan keunggulan produk, batasan durasi, atau pesan utama...', 'Add key product notes, duration targets, or core takeaways...')
              }
              className="w-full px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            disabled={loading}
            onClick={runAi}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{t('Generate dengan Gemini AI', 'Generate with Gemini AI')}</span>
          </button>

          <button
            type="button"
            onClick={runLocal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Cpu className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            <span>{t('Generate Mode Lokal', 'Run Local Mode')}</span>
          </button>
        </div>
      </div>

      {/* Matching admin templates */}
      {matchingTemplates.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {t('Template Studio Tersedia', 'Available Studio Templates')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matchingTemplates.map((tpl) => (
              <div key={tpl.id} className="rounded-lg border border-slate-100 dark:border-slate-800 p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{tpl.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{tpl.platform} · {tpl.niche}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTopic(tpl.title);
                    setPlatform(tpl.platform);
                    setNiche(tpl.niche);
                    setExtra(tpl.content);
                    notify(t('Template dimuat ke formulir.', 'Template loaded into form.'), 'info');
                  }}
                  className="text-[11px] font-medium text-indigo-600 dark:text-cyan-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t('Pakai', 'Use')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {resultData && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3">
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {t('Hasil Siap', 'Result Ready')}
              </span>
              {' · '}
              <span>{resultMode === 'ai' ? 'Gemini AI' : t('Mode Lokal (Template Terstruktur)', 'Local Mode (Structured Draft)')}</span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyAll}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editing) setEditDraft(formatOutputAsPlainText(tool.slug, resultData));
                  setEditing(!editing);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                {editing ? <Eye className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                <span>{editing ? t('Pratinjau', 'Preview') : 'Edit'}</span>
              </button>
              <button
                type="button"
                onClick={resultMode === 'ai' ? runAi : runLocal}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t('Ulang', 'Regenerate')}</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{t('Simpan', 'Save')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('txt')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>TXT</span>
              </button>
              <button
                type="button"
                onClick={() => handleExport('json')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>JSON</span>
              </button>
            </div>
          </div>

          {editing ? (
            <textarea
              value={editDraft}
              onChange={(e) => setEditDraft(e.target.value)}
              rows={18}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 font-mono text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          ) : (
            <GeneratorOutputView toolSlug={tool.slug} data={resultData} />
          )}
        </div>
      )}

      {/* Generous separation before ad slot */}
      <div className="pt-4">
        <AdSlot placement="toolBottom" />
      </div>

      {/* Internal SEO links to related tools */}
      {relatedTools.length > 0 && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            {t('Alat Terkait', 'Related Tools')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {relatedTools.map((rel) => {
              const Icon = rel.icon;
              return (
                <Link
                  key={rel.slug}
                  to={`/tools/${rel.slug}`}
                  className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-cyan-600 transition-colors"
                >
                  <Icon className="w-4 h-4 text-indigo-600 dark:text-cyan-400 shrink-0" />
                  <span className="truncate">{t(rel.nameId, rel.nameEn)}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
