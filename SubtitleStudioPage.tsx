import React, { useEffect, useState } from 'react';
import { Download, Plus, Trash2, Wand2 } from 'lucide-react';
import { AdSlot } from '../../components/AdSlot';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';
import { downloadTextFile } from '../../lib/api';

interface Cue {
  id: string;
  start: string;
  end: string;
  text: string;
}

function toTimestamp(totalSec: number, sep: ',' | '.'): string {
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = Math.floor(totalSec % 60);
  const ms = Math.round((totalSec - Math.floor(totalSec)) * 1000);
  const p = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${p(hrs)}:${p(mins)}:${p(secs)}${sep}${p(ms, 3)}`;
}

export const SubtitleStudioPage: React.FC = () => {
  const { t, markToolVisited, notify } = useApp();
  const [rawScript, setRawScript] = useState('');
  const [secPerLine, setSecPerLine] = useState(3);
  const [cues, setCues] = useState<Cue[]>([
    { id: '1', start: '00:00:00,000', end: '00:00:03,000', text: 'Halo! Di video ini kita bahas tips konten ringkas.' },
    { id: '2', start: '00:00:03,000', end: '00:00:06,000', text: 'Langkah pertama, fokus pada satu pertanyaan utama audiens.' },
  ]);

  useEffect(() => {
    markToolVisited('subtitle-studio');
  }, [markToolVisited]);

  const autoSegment = () => {
    const clean = rawScript.trim();
    if (!clean) return;
    const chunks = clean
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const next: Cue[] = chunks.map((line, i) => ({
      id: crypto.randomUUID(),
      start: toTimestamp(i * secPerLine, ','),
      end: toTimestamp((i + 1) * secPerLine, ','),
      text: line,
    }));
    setCues(next);
    notify(t(`${next.length} baris subtitle dibuat.`, `${next.length} subtitle cues created.`), 'success');
  };

  const exportSRT = () => {
    const out = cues
      .map((c, i) => `${i + 1}\n${c.start.replace('.', ',')} --> ${c.end.replace('.', ',')}\n${c.text}\n`)
      .join('\n');
    downloadTextFile('subtitles.srt', out);
    notify(t('File SRT berhasil diekspor.', 'SRT file exported.'), 'success');
  };

  const exportVTT = () => {
    const body = cues
      .map((c, i) => `${i + 1}\n${c.start.replace(',', '.')} --> ${c.end.replace(',', '.')}\n${c.text}\n`)
      .join('\n');
    downloadTextFile('subtitles.vtt', `WEBVTT\n\n${body}`);
    notify(t('File VTT berhasil diekspor.', 'VTT file exported.'), 'success');
  };

  return (
    <div className="space-y-5">
      <SEOHead
        title="Subtitle Studio — Creator Studio AI"
        description={t('Editor subtitle browser dengan auto-split dan ekspor SRT/VTT.', 'Browser subtitle editor with auto-segmentation and SRT/VTT export.')}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Subtitle Studio
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t('Susun baris subtitle secara presisi lalu ekspor ke format SRT atau VTT.', 'Edit timed subtitle cues and export directly to SRT or VTT.')}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={exportSRT} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            <span>Export SRT</span>
          </button>
          <button type="button" onClick={exportVTT} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-medium cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            <span>Export VTT</span>
          </button>
        </div>
      </div>

      {/* Auto segment helper */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <h2 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
          {t('Ubah Naskah Jadi Baris Subtitle Otomatis', 'Auto-Split Script Into Subtitles')}
        </h2>
        <textarea
          rows={3}
          value={rawScript}
          onChange={(e) => setRawScript(e.target.value)}
          placeholder={t('Tempel naskah Anda di sini (dipisah per kalimat atau baris)...', 'Paste your script here (split by sentence or newline)...')}
          className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100"
        />
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <span>{t('Durasi per baris (detik)', 'Seconds per line')}</span>
            <input
              type="number"
              min={1}
              max={15}
              value={secPerLine}
              onChange={(e) => setSecPerLine(Math.max(1, Number(e.target.value)))}
              className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono tabular-nums"
            />
          </label>
          <button
            type="button"
            onClick={autoSegment}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-cyan-300 font-medium cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{t('Bagi Otomatis', 'Split Cues')}</span>
          </button>
        </div>
      </div>

      {/* Cue list */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
            {t('Daftar Baris Subtitle', 'Subtitle Cues')} ({cues.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setCues((prev) => [
                ...prev,
                {
                  id: crypto.randomUUID(),
                  start: toTimestamp(prev.length * secPerLine, ','),
                  end: toTimestamp((prev.length + 1) * secPerLine, ','),
                  text: '',
                },
              ])
            }
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-cyan-400 hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('Tambah Baris', 'Add Cue')}</span>
          </button>
        </div>

        <div className="space-y-2">
          {cues.map((cue, idx) => (
            <div key={cue.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center border-b border-slate-100 dark:border-slate-800 pb-2">
              <span className="md:col-span-1 font-mono tabular-nums text-xs text-slate-400">#{idx + 1}</span>
              <input
                type="text"
                value={cue.start}
                onChange={(e) => setCues((prev) => prev.map((c) => (c.id === cue.id ? { ...c, start: e.target.value } : c)))}
                className="md:col-span-2 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-[11px] tabular-nums"
              />
              <input
                type="text"
                value={cue.end}
                onChange={(e) => setCues((prev) => prev.map((c) => (c.id === cue.id ? { ...c, end: e.target.value } : c)))}
                className="md:col-span-2 px-2 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-[11px] tabular-nums"
              />
              <input
                type="text"
                value={cue.text}
                onChange={(e) => setCues((prev) => prev.map((c) => (c.id === cue.id ? { ...c, text: e.target.value } : c)))}
                placeholder={t('Teks subtitle...', 'Subtitle text...')}
                className="md:col-span-6 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
              <button
                type="button"
                onClick={() => setCues((prev) => prev.filter((c) => c.id !== cue.id))}
                className="md:col-span-1 justify-self-end p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded cursor-pointer"
                aria-label="Delete cue"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <AdSlot placement="toolBottom" />
    </div>
  );
};
