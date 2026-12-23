import React, { useEffect, useRef, useState } from 'react';
import { Copy, Loader2, Send, Trash2 } from 'lucide-react';
import { SEOHead } from '../../components/SEOHead';
import { useApp } from '../../context/AppContext';
import { callAiChat, copyToClipboard } from '../../lib/api';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  mode?: 'ai' | 'local';
}

function localAssistantReply(message: string, isEn: boolean): string {
  const lower = message.toLowerCase();
  if (lower.includes('hook') || lower.includes('pembuka')) {
    return isEn
      ? 'Try these 3 opening hook structures:\n1. Problem + promise: "If you still struggle with X, fix these 2 steps first."\n2. Direct outcome: "Here is the exact workflow I use to keep X simple."\n3. Question: "Why do most beginners miss this detail in X?"'
      : 'Coba 3 pola hook pembuka ini:\n1. Masalah + janji: "Kalau kamu masih bingung soal X, rapikan 2 hal ini dulu."\n2. Hasil langsung: "Ini alur sederhana yang saya pakai supaya X lebih cepat selesai."\n3. Pertanyaan: "Kenapa banyak pemula melewatkan satu detail kecil di X?"';
  }
  if (lower.includes('judul') || lower.includes('title')) {
    return isEn
      ? 'For clearer titles: put the main topic in the first 40 characters, keep the full title under 60 characters when possible, and pair it with a 2–4 word thumbnail that adds context rather than repeating the exact headline.'
      : 'Tips judul yang kuat: letakkan topik utama di 40 karakter pertama, usahakan panjang total di bawah 60 karakter, dan padukan dengan thumbnail 2–4 kata yang melengkapi pesan judul.';
  }
  if (lower.includes('ide') || lower.includes('idea')) {
    return isEn
      ? 'Pick 3 repeating content pillars: (1) Tutorials / How-To, (2) Common mistakes & fixes, and (3) Honest behind-the-scenes or Q&A from real comments.'
      : 'Bangun 3 pilar konten rutin: (1) Tutorial langkah demi langkah, (2) Kesalahan umum dan solusinya, serta (3) Di balik layar atau Q&A dari komentar nyata audiens.';
  }
  return isEn
    ? 'Gemini AI is not connected right now, so here is a quick checklist: clarify one audience question, write a short 3-point outline, draft your hook last, and open Script Writer or Content Generator to build the full package in Local Mode.'
    : 'Koneksi Gemini AI sedang tidak aktif, jadi ini panduan cepat lokal: pilih satu pertanyaan audiens, susun 3 poin inti, tulis hook terakhir agar lebih tajam, lalu buka AI Content Generator atau Script Writer untuk menyusun paket lengkapnya di Mode Lokal.';
}

export const AiAssistantPage: React.FC = () => {
  const { lang, t, publicConfig, markToolVisited, notify } = useApp();
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const aiReady = Boolean(publicConfig?.ai.configured);

  useEffect(() => {
    markToolVisited('ai-assistant');
  }, [markToolVisited]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async (textOverride?: string) => {
    const content = (textOverride ?? input).trim();
    if (!content || sending) return;
    const userMsg: ChatItem = { id: crypto.randomUUID(), role: 'user', content };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    const res = await callAiChat(
      nextHistory.map((m) => ({ role: m.role, content: m.content })),
      lang
    );

    if (res.ok && res.reply) {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: 'assistant', content: res.reply!, mode: 'ai' },
      ]);
    } else {
      const fallback = localAssistantReply(content, lang === 'en');
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `${res.error ? `(${res.error})\n\n` : ''}${fallback}`,
          mode: 'local',
        },
      ]);
    }
    setSending(false);
  };

  const prompts =
    lang === 'en'
      ? [
          'Give me 3 strong hooks for a tutorial video',
          'How do I structure a 30-second TikTok product review?',
          'Suggest weekly content pillars for a small coffee brand',
        ]
      : [
          'Buatkan 3 hook pembuka untuk video tutorial',
          'Bagaimana struktur review produk TikTok 30 detik?',
          'Beri contoh pilar konten mingguan untuk UMKM kuliner',
        ];

  return (
    <div className="space-y-4">
      <SEOHead
        title="AI Assistant — Creator Studio AI"
        description={t('Chat asisten khusus kebutuhan content creator.', 'Dedicated assistant chat for content creators.')}
      />

      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            AI Assistant
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {aiReady
              ? t('Terhubung ke Gemini AI · Siap membantu strategi, naskah, dan revisi konten.', 'Connected to Gemini AI · Ready for strategy, scripts, and content edits.')
              : t('Mode Panduan Lokal aktif · Atur GEMINI_API_KEY di server untuk respons AI penuh.', 'Local guidance mode active · Configure GEMINI_API_KEY on server for full AI responses.')}
          </p>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={() => setMessages([])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t('Bersihkan', 'Clear')}</span>
          </button>
        )}
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-[60vh] min-h-[420px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                {t(
                  'Tanyakan apa saja soal ide konten, hook, naskah, judul SEO, atau strategi publikasi.',
                  'Ask about content ideas, hooks, scripts, SEO titles, or publishing workflows.'
                )}
              </p>
              <div className="flex flex-col gap-2 w-full">
                {prompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => sendMessage(p)}
                    className="text-left px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-cyan-600 transition-colors cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.content}
                </div>
                {msg.role === 'assistant' && (
                  <div className="mt-1 flex items-center gap-3 text-[11px] text-slate-400 px-1">
                    <span>{msg.mode === 'ai' ? 'Gemini AI' : t('Panduan Lokal', 'Local Guide')}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        const ok = await copyToClipboard(msg.content);
                        notify(ok ? t('Disalin.', 'Copied.') : t('Gagal menyalin.', 'Failed.'), ok ? 'success' : 'error');
                      }}
                      className="inline-flex items-center gap-1 hover:text-indigo-600 dark:hover:text-cyan-400 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{t('Salin', 'Copy')}</span>
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
          {sending && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
              <span>{t('Menyusun jawaban...', 'Drafting reply...')}</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="border-t border-slate-200 dark:border-slate-800 p-3 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('Tulis pertanyaan konten Anda...', 'Type your creator question...')}
            className="flex-1 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t('Kirim', 'Send')}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
