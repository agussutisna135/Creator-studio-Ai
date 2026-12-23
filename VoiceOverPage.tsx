import React, { useEffect, useState } from 'react';
import { Play, Square, Pause } from 'lucide-react';
import { AdSlot } from '../../components/AdSlot';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';

export const VoiceOverPage: React.FC = () => {
  const { t, markToolVisited, notify } = useApp();
  const [text, setText] = useState(
    t(
      'Halo! Selamat datang di Creator Studio AI. Di video singkat ini kita akan membahas tiga langkah mudah merapikan alur produksi konten mingguan Anda.',
      'Hello! Welcome to Creator Studio AI. In this quick guide we share three practical steps to streamline your weekly content workflow.'
    )
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState('');
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    markToolVisited('voice-over');
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      setVoices(list);
      if (list.length > 0 && !selectedVoice) {
        const preferred = list.find((v) => v.lang.toLowerCase().startsWith('id')) || list[0];
        setSelectedVoice(preferred.name);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [markToolVisited, supported, selectedVoice]);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const estSeconds = Math.round((wordCount / 145) * 60 / rate);

  const handleSpeak = () => {
    if (!supported) {
      notify(t('Browser tidak mendukung Speech Synthesis.', 'Browser does not support Speech Synthesis.'), 'error');
      return;
    }
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = voices.find((v) => v.name === selectedVoice);
    if (voice) utter.voice = voice;
    utter.rate = rate;
    utter.pitch = pitch;
    utter.volume = volume;
    utter.onstart = () => {
      setSpeaking(true);
      setPaused(false);
    };
    utter.onend = () => {
      setSpeaking(false);
      setPaused(false);
    };
    utter.onerror = () => {
      setSpeaking(false);
      setPaused(false);
    };
    window.speechSynthesis.speak(utter);
  };

  const handlePauseToggle = () => {
    if (!supported || !speaking) return;
    if (paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.pause();
      setPaused(true);
    }
  };

  const handleStop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
    setPaused(false);
  };

  return (
    <div className="space-y-5">
      <SEOHead
        title="Voice Over Studio — Creator Studio AI"
        description={t('Preview narasi voice-over dengan kontrol suara bawaan perangkat.', 'Preview voice-over scripts using built-in browser voices with speed and pitch controls.')}
      />

      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Voice Over Studio
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {t(
            'Uji tempo dan intonasi naskah langsung menggunakan suara bawaan browser/perangkat (tanpa biaya API).',
            'Test script pacing and intonation directly using your device built-in speech voices.'
          )}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>{t('Teks Narasi', 'Narration Script')}</span>
            <span className="font-mono tabular-nums">
              {wordCount} {t('kata', 'words')} · ~{estSeconds}s
            </span>
          </div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-slate-500 mb-1">{t('Pilihan Suara', 'Voice')}</label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            >
              {voices.length === 0 ? (
                <option value="">{t('Suara bawaan sistem', 'System default voice')}</option>
              ) : (
                voices.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({v.lang})
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="flex justify-between text-slate-500 mb-1">
              <span>{t('Kecepatan', 'Speed')}</span>
              <span className="font-mono tabular-nums">{rate.toFixed(2)}x</span>
            </label>
            <input type="range" min={0.5} max={1.8} step={0.05} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="flex justify-between text-slate-500 mb-1">
              <span>Pitch</span>
              <span className="font-mono tabular-nums">{pitch.toFixed(2)}</span>
            </label>
            <input type="range" min={0.5} max={1.5} step={0.05} value={pitch} onChange={(e) => setPitch(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="flex justify-between text-slate-500 mb-1">
              <span>Volume</span>
              <span className="font-mono tabular-nums">{Math.round(volume * 100)}%</span>
            </label>
            <input type="range" min={0.1} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-full" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleSpeak}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>{t('Putar Preview', 'Play Preview')}</span>
          </button>
          <button
            type="button"
            disabled={!speaking}
            onClick={handlePauseToggle}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm disabled:opacity-40 cursor-pointer"
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span>{paused ? t('Lanjut', 'Resume') : t('Jeda', 'Pause')}</span>
          </button>
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Square className="w-4 h-4" />
            <span>Stop</span>
          </button>
        </div>
      </div>

      <AdSlot placement="toolBottom" />
    </div>
  );
};
