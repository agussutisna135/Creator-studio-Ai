import React, { useEffect, useRef, useState } from 'react';
import { FlipHorizontal, Pause, Play, RotateCcw } from 'lucide-react';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';

export const TeleprompterPage: React.FC = () => {
  const { t, markToolVisited } = useApp();
  const [script, setScript] = useState(
    t(
      'Halo semuanya!\n\nHari ini kita akan membahas langkah sederhana membuat konten lebih rapi dan konsisten.\n\nPertama, tentukan satu topik utama yang benar-benar menjawab pertanyaan audiens Anda.\n\nKedua, susun tiga poin inti sebelum menyalakan kamera supaya alurnya tetap singkat.\n\nKetiga, akhiri dengan satu ajakan bertindak yang jelas.\n\nTerima kasih sudah menonton, tulis pertanyaan Anda di kolom komentar!',
      'Hello everyone!\n\nToday we are covering a simple way to make your content sharper and more consistent.\n\nFirst, pick one clear topic that solves a real viewer question.\n\nSecond, outline three concise points before hitting record.\n\nThird, close with one direct call to action.\n\nThanks for watching—drop your questions in the comments below!'
    )
  );
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(40);
  const [fontSize, setFontSize] = useState(36);
  const [mirror, setMirror] = useState(false);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    markToolVisited('teleprompter');
  }, [markToolVisited]);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (scrollerRef.current) {
        scrollerRef.current.scrollTop += speed * dt;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'TEXTAREA' || target.tagName === 'INPUT') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const resetScroll = () => {
    setPlaying(false);
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
  };

  return (
    <div className="space-y-4">
      <SEOHead
        title="Teleprompter — Creator Studio AI"
        description={t('Teleprompter browser dengan auto-scroll, mirror mode, dan pengaturan kecepatan.', 'Browser teleprompter with auto-scroll, mirror mode, and speed control.')}
      />

      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Teleprompter
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t('Tekan tombol Spasi untuk mulai atau menjeda guliran otomatis.', 'Press Spacebar anytime to toggle auto-scroll.')}
        </p>
      </div>

      {/* Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPlaying(!playing)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium cursor-pointer"
          >
            {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{playing ? t('Jeda', 'Pause') : t('Mulai', 'Play')}</span>
          </button>
          <button
            type="button"
            onClick={resetScroll}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={() => setMirror(!mirror)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border cursor-pointer ${
              mirror ? 'border-cyan-500 bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300' : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <FlipHorizontal className="w-3.5 h-3.5" />
            <span>Mirror</span>
          </button>
        </div>

        <label className="flex items-center gap-2">
          <span className="text-slate-500">{t('Kecepatan', 'Speed')}</span>
          <input type="range" min={10} max={140} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
          <span className="font-mono tabular-nums w-8">{speed}</span>
        </label>

        <label className="flex items-center gap-2">
          <span className="text-slate-500">{t('Ukuran', 'Font')}</span>
          <input type="range" min={20} max={64} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} />
          <span className="font-mono tabular-nums w-8">{fontSize}</span>
        </label>
      </div>

      {/* Teleprompter viewport */}
      <div className="relative rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
        <div
          className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-cyan-400/60 z-10"
          aria-hidden="true"
        />
        <div
          ref={scrollerRef}
          className="h-[380px] overflow-y-auto px-6 sm:px-12 py-32 text-white font-display font-semibold leading-snug"
          style={{
            fontSize: `${fontSize}px`,
            transform: mirror ? 'scaleX(-1)' : 'none',
          }}
        >
          <p className="whitespace-pre-line max-w-3xl mx-auto text-center">{script}</p>
        </div>
      </div>

      {/* Script Editor */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2">
        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
          {t('Edit Naskah Teleprompter', 'Edit Teleprompter Script')}
        </label>
        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          rows={6}
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
        />
      </div>
    </div>
  );
};
