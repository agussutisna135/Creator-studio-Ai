// Deterministic local template-based content generator.
// Used strictly when explicitly running in Local Mode or when Gemini API is unavailable.
// Never fabricates live search volumes, trend percentages, or external analytics.

export interface LocalGenInput {
  topic: string;
  niche: string;
  platform: string;
  language: 'id' | 'en';
  style: string;
  audience: string;
  extra?: string;
}

function slugifyTag(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24);
}

function slugifyUrl(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
}

function cap(text: string): string {
  const t = text.trim();
  return t ? t[0].toUpperCase() + t.slice(1) : '';
}

export function generateLocalOutput(tool: string, input: LocalGenInput): Record<string, unknown> {
  const isEn = input.language === 'en';
  const topic = input.topic.trim() || (isEn ? 'Content Creation' : 'Pembuatan Konten');
  const niche = input.niche.trim() || (isEn ? 'General' : 'Umum');
  const platform = input.platform || 'YouTube';
  const audience = input.audience.trim() || (isEn ? 'beginners and active creators' : 'pemula dan creator aktif');
  const tagTopic = slugifyTag(topic) || 'konten';
  const tagNiche = slugifyTag(niche) || 'creator';
  const tagPlat = slugifyTag(platform) || 'socialmedia';

  switch (tool) {
    case 'content-generator':
      return isEn
        ? {
            titles: [
              `${cap(topic)}: A Practical Guide for ${audience}`,
              `5 Mistakes to Avoid with ${cap(topic)} on ${platform}`,
              `How to Start ${cap(topic)} Step by Step`,
              `Before You Try ${cap(topic)}, Watch This Breakdown`,
              `${cap(topic)} Checklist for ${niche} Creators`,
            ],
            hooks: [
              `If you are still struggling with ${topic}, focus on these 3 simple steps first.`,
              `Most ${audience} skip this one detail in ${topic} — here is how to fix it.`,
              `Save this quick ${platform} framework so you never start ${topic} from scratch.`,
            ],
            description: `In this ${platform} guide, we break down ${topic} specifically for ${audience} in the ${niche} space. You will get an actionable workflow, practical pitfalls to avoid, and a simple checklist you can apply today.`,
            caption: `Working on ${topic} does not need to feel overwhelming.\n\nHere is a clean ${platform} structure tailored for ${audience}:\n1. Clarify the main problem.\n2. Share one concrete example.\n3. Close with one clear next step.\n\nSave this post for your next upload.`,
            hashtags: [
              `#${tagTopic}`, `#${tagNiche}`, `#${tagPlat}`, '#ContentCreator', '#CreatorTips',
              '#DigitalStrategy', '#ContentPlanning', '#SocialMediaTips', '#LearnOnSocial', '#Storytelling',
              '#SmallBusinessTips', '#CreatorStudioAI',
            ],
            keywords: [
              `${topic} guide`,
              `${topic} for beginners`,
              `how to do ${topic}`,
              `${topic} tips ${platform}`,
              `${niche} ${topic}`,
              `${topic} checklist`,
              `${topic} mistakes`,
              `best ${topic} workflow`,
            ],
            scriptOutline: [
              `00:00 — Hook: State the core friction around ${topic}.`,
              `00:15 — Context: Why ${audience} benefit from solving this early.`,
              `00:45 — Step 1–3: Walk through your real process with examples.`,
              `02:00 — Common mistake: Highlight what wastes time or clarity.`,
              `02:45 — Summary & CTA: Recap and ask a specific viewer question.`,
            ],
            cta: [
              `Comment your biggest hurdle with ${topic} so I can cover it next.`,
              `Save this guide and share it with a creator working on ${niche}.`,
              `Follow for weekly practical ${platform} workflows.`,
            ],
            thumbnailConcept: {
              headline: `${cap(topic).slice(0, 22)}!`,
              visualScene: `Clean split frame showing a messy vs. structured ${niche} desk setup.`,
              colorMood: 'Deep slate background with crisp indigo and cyan rim lighting.',
              composition: 'Bold 2–4 word title on the left, expressive subject or object on the right.',
            },
          }
        : {
            titles: [
              `Panduan Praktis ${cap(topic)} untuk ${audience}`,
              `5 Kesalahan Umum Saat Membahas ${cap(topic)} di ${platform}`,
              `Cara Memulai ${cap(topic)} Langkah demi Langkah`,
              `Sebelum Coba ${cap(topic)}, Pahami Dulu Poin Penting Ini`,
              `Checklist ${cap(topic)} untuk Creator ${niche}`,
            ],
            hooks: [
              `Kalau kamu masih bingung mulai ${topic}, cukup fokus pada 3 langkah sederhana ini.`,
              `Banyak ${audience} melewatkan satu hal kecil saat mengerjakan ${topic} — begini cara merapikannya.`,
              `Simpan kerangka ${platform} ini supaya kamu tidak perlu mulai ${topic} dari nol.`,
            ],
            description: `Di konten ${platform} ini, kita membahas ${topic} secara praktis untuk ${audience} di niche ${niche}. Lengkap dengan alur langkah, kesalahan yang perlu dihindari, dan checklist yang bisa langsung dipraktikkan hari ini.`,
            caption: `Mengerjakan ${topic} tidak harus rumit.\n\nCoba pakai alur ringkas ini untuk ${platform}:\n1. Mulai dari masalah utama audiens.\n2. Berikan contoh nyata yang mudah dipahami.\n3. Tutup dengan satu ajakan yang jelas.\n\nSimpan postingan ini untuk referensi produksi berikutnya.`,
            hashtags: [
              `#${tagTopic}`, `#${tagNiche}`, `#${tagPlat}`, '#ContentCreator', '#TipsKonten',
              '#BelajarKonten', '#UMKMIndonesia', '#CreatorIndonesia', '#StrategiKonten', '#KreatorPemula',
              '#KontenEdukasi', '#IdeKonten',
            ],
            keywords: [
              `cara ${topic}`,
              `panduan ${topic} pemula`,
              `tips ${topic} ${platform}`,
              `contoh ${topic} ${niche}`,
              `kesalahan ${topic}`,
              `langkah ${topic}`,
              `checklist ${topic}`,
              `strategi ${topic}`,
            ],
            scriptOutline: [
              `00:00 — Hook: Sampaikan masalah nyata seputar ${topic}.`,
              `00:15 — Konteks: Jelaskan kenapa topik ini relevan bagi ${audience}.`,
              `00:45 — Inti Materi: Uraikan 3 langkah praktis beserta contoh.`,
              `02:00 — Kesalahan Umum: Soroti hal yang sering membuang waktu.`,
              `02:45 — Penutup & CTA: Ringkas poin utama lalu ajak komentar.`,
            ],
            cta: [
              `Tulis di komentar kendala terbesar kamu soal ${topic}.`,
              `Simpan konten ini dan bagikan ke teman di bidang ${niche}.`,
              `Ikuti akun ini untuk panduan praktis ${platform} lainnya.`,
            ],
            thumbnailConcept: {
              headline: `${cap(topic).slice(0, 20)}`,
              visualScene: `Tampilan kontras sebelum & sesudah yang rapi sesuai niche ${niche}.`,
              colorMood: 'Latar gelap slate dengan aksen cahaya biru dan cyan yang kontras.',
              composition: 'Teks besar 2–4 kata di kiri, objek utama atau ekspresi wajah di kanan.',
            },
          };

    case 'seo-title': {
      const patterns = isEn
        ? [
            { text: `${cap(topic)}: Complete Step-by-Step Guide`, angle: 'How-To' },
            { text: `7 Practical ${cap(topic)} Tips for ${audience}`, angle: 'Listicle' },
            { text: `Stop Making These ${cap(topic)} Mistakes`, angle: 'Problem-Solution' },
            { text: `How to Master ${cap(topic)} on ${platform}`, angle: 'Platform SEO' },
            { text: `${cap(topic)} Explained Simply in 5 Minutes`, angle: 'Fast Value' },
            { text: `The Honest Truth About ${cap(topic)} for ${niche}`, angle: 'Curiosity' },
            { text: `Beginner vs Pro: ${cap(topic)} Workflow`, angle: 'Comparison' },
            { text: `Before You Start ${cap(topic)}, Read This`, angle: 'Warning / Hook' },
            { text: `My Simple Checklist for ${cap(topic)}`, angle: 'Framework' },
            { text: `3 Things I Wish I Knew About ${cap(topic)}`, angle: 'Storytelling' },
            { text: `${cap(topic)} That Actually Fits ${audience}`, angle: 'Audience Fit' },
            { text: `Easy ${cap(topic)} Setup for Busy Creators`, angle: 'Benefit' },
          ]
        : [
            { text: `Panduan Lengkap ${cap(topic)} dari Nol`, angle: 'Tutorial' },
            { text: `7 Tips Praktis ${cap(topic)} untuk ${audience}`, angle: 'Listicle' },
            { text: `Hindari Kesalahan Ini Saat Mengerjakan ${cap(topic)}`, angle: 'Masalah-Solusi' },
            { text: `Cara Optimasi ${cap(topic)} di ${platform}`, angle: 'SEO Platform' },
            { text: `${cap(topic)} Dijelaskan Sederhana dalam 5 Menit`, angle: 'Nilai Cepat' },
            { text: `Fakta Jujur Tentang ${cap(topic)} di Niche ${niche}`, angle: 'Rasa Penasaran' },
            { text: `Pemula vs Berpengalaman: Alur ${cap(topic)}`, angle: 'Perbandingan' },
            { text: `Sebelum Memulai ${cap(topic)}, Cek 5 Hal Ini`, angle: 'Peringatan' },
            { text: `Checklist Sederhana ${cap(topic)} Siap Pakai`, angle: 'Kerangka' },
            { text: `3 Hal yang Baru Saya Pahami Soal ${cap(topic)}`, angle: 'Storytelling' },
            { text: `${cap(topic)} yang Cocok untuk ${audience}`, angle: 'Target Audiens' },
            { text: `Strategi Ringkas ${cap(topic)} untuk Kreator Sibuk`, angle: 'Manfaat' },
          ];

      return {
        titles: patterns.map((p) => ({
          text: p.text,
          angle: p.angle,
          charCount: p.text.length,
          tip:
            p.text.length <= 60
              ? isEn
                ? 'Good length for search results and mobile truncation.'
                : 'Panjang ideal untuk hasil pencarian dan tampilan mobile.'
              : isEn
              ? 'Consider trimming slightly to stay under 60 characters.'
              : 'Pertimbangkan memendekkan sedikit agar di bawah 60 karakter.',
        })),
        recommendations: isEn
          ? [
              'Place the primary keyword within the first 40 characters.',
              'Pair the title with a thumbnail that complements rather than repeats the exact words.',
              'Avoid misleading clickbait that lowers viewer retention.',
              'Test two distinct angles across similar uploads to compare real CTR.',
            ]
          : [
              'Letakkan kata kunci utama di 40 karakter pertama.',
              'Padukan judul dengan thumbnail yang melengkapi pesan, bukan menyalin penuh.',
              'Hindari clickbait berlebihan agar retensi penonton tetap sehat.',
              'Uji sudut judul berbeda pada konten serupa untuk melihat CTR nyata.',
            ],
      };
    }

    case 'hashtag-generator':
      return {
        general: isEn
          ? ['#ContentCreator', '#CreatorTips', '#SocialMedia', '#DigitalCreator', '#DailyContent', '#OnlineGrowth', '#CreativeProcess', '#LearnToday']
          : ['#ContentCreator', '#TipsKonten', '#KreatorIndonesia', '#KontenEdukasi', '#BelajarBareng', '#MediaSosial', '#IdeKonten', '#DigitalCreator'],
        niche: [`#${tagTopic}`, `#${tagNiche}`, `#tips${tagTopic}`, `#belajar${tagNiche}`, `#${tagNiche}tips`, `#${tagPlat}${tagNiche}`, `#panduan${tagTopic}`, `#${tagNiche}creator`],
        local: isEn
          ? ['#LocalCreator', '#SmallBusiness', '#IndieCreator', '#CommunityFirst', '#LocalBrand', '#CreatorCommunity']
          : ['#UMKMIndonesia', '#BrandLokal', '#CreatorLokal', '#UsahaKecil', '#KomunitasKreator', '#ProdukLokal'],
        brand: [`#${tagNiche}studio`, `#${tagTopic}series`, `#bareng${tagNiche}`, `#catatan${tagNiche}`, `#jurnal${tagTopic}`, '#creatorstudioai'],
        strategyTip: isEn
          ? `Use 3–5 focused hashtags on ${platform} combining niche and general discovery tags rather than stuffing dozens of unrelated tags.`
          : `Gunakan 3–5 hashtag relevan di ${platform} dengan kombinasi niche dan umum agar tetap rapi dan tepat sasaran.`,
      };

    case 'keyword-research':
      return {
        primaryKeywords: [
          topic.toLowerCase(),
          isEn ? `${topic.toLowerCase()} guide` : `panduan ${topic.toLowerCase()}`,
          isEn ? `${topic.toLowerCase()} tips` : `tips ${topic.toLowerCase()}`,
          isEn ? `how to ${topic.toLowerCase()}` : `cara ${topic.toLowerCase()}`,
          `${niche.toLowerCase()} ${topic.toLowerCase()}`,
          isEn ? `${topic.toLowerCase()} ${platform.toLowerCase()}` : `${topic.toLowerCase()} ${platform.toLowerCase()}`,
        ],
        longTailKeywords: isEn
          ? [
              `how to start ${topic.toLowerCase()} for beginners`,
              `simple ${topic.toLowerCase()} checklist for ${platform.toLowerCase()}`,
              `common mistakes in ${topic.toLowerCase()}`,
              `step by step ${topic.toLowerCase()} workflow`,
              `${topic.toLowerCase()} examples for ${niche.toLowerCase()}`,
              `best practices for ${topic.toLowerCase()}`,
              `${topic.toLowerCase()} ideas for ${audience.toLowerCase()}`,
              `free tools for ${topic.toLowerCase()}`,
            ]
          : [
              `cara memulai ${topic.toLowerCase()} untuk pemula`,
              `checklist ${topic.toLowerCase()} praktis di ${platform.toLowerCase()}`,
              `kesalahan umum saat ${topic.toLowerCase()}`,
              `langkah demi langkah ${topic.toLowerCase()}`,
              `contoh ${topic.toLowerCase()} untuk ${niche.toLowerCase()}`,
              `rekomendasi alur kerja ${topic.toLowerCase()}`,
              `ide ${topic.toLowerCase()} untuk ${audience.toLowerCase()}`,
              `alat gratis untuk ${topic.toLowerCase()}`,
            ],
        searchIntents: isEn
          ? [
              { keyword: `how to ${topic.toLowerCase()}`, intent: 'Informational', contentAngle: 'Tutorial or walkthrough' },
              { keyword: `${topic.toLowerCase()} mistakes`, intent: 'Informational', contentAngle: 'Problem-solution checklist' },
              { keyword: `${topic.toLowerCase()} template`, intent: 'Commercial', contentAngle: 'Comparison or ready template' },
              { keyword: `best tools for ${topic.toLowerCase()}`, intent: 'Commercial', contentAngle: 'Honest tool roundup' },
              { keyword: `${topic.toLowerCase()} for ${niche.toLowerCase()}`, intent: 'Informational', contentAngle: 'Case-based guide' },
              { keyword: `${topic.toLowerCase()} service`, intent: 'Transactional', contentAngle: 'Clear offer or consultation page' },
            ]
          : [
              { keyword: `cara ${topic.toLowerCase()}`, intent: 'Informasional', contentAngle: 'Video tutorial / panduan langkah' },
              { keyword: `kesalahan ${topic.toLowerCase()}`, intent: 'Informasional', contentAngle: 'Daftar kesalahan & solusi' },
              { keyword: `template ${topic.toLowerCase()}`, intent: 'Komersial', contentAngle: 'Template siap pakai / perbandingan' },
              { keyword: `rekomendasi alat ${topic.toLowerCase()}`, intent: 'Komersial', contentAngle: 'Review jujur alat & fitur' },
              { keyword: `${topic.toLowerCase()} untuk ${niche.toLowerCase()}`, intent: 'Informasional', contentAngle: 'Studi kasus praktis' },
              { keyword: `jasa ${topic.toLowerCase()}`, intent: 'Transaksional', contentAngle: 'Halaman penawaran / konsultasi' },
            ],
        questions: isEn
          ? [
              `What is the easiest way to start ${topic}?`,
              `How long does it take to see results from ${topic}?`,
              `What tools are actually needed for ${topic}?`,
              `Which mistakes slow down beginners in ${topic}?`,
              `How do you adapt ${topic} for ${platform}?`,
              `How can ${audience} stay consistent with ${topic}?`,
            ]
          : [
              `Bagaimana cara paling mudah memulai ${topic}?`,
              `Alat apa saja yang benar-benar dibutuhkan untuk ${topic}?`,
              `Kesalahan apa yang paling sering menghambat pemula saat ${topic}?`,
              `Bagaimana menyesuaikan ${topic} agar cocok di ${platform}?`,
              `Apa indikator sederhana bahwa ${topic} berjalan baik?`,
              `Bagaimana agar ${audience} bisa konsisten mengerjakan ${topic}?`,
            ],
        dataNote: isEn
          ? 'Local mode provides qualitative keyword ideas only. Verify actual search volume and competition using Google Keyword Planner, Google Search Console, or YouTube Studio Research.'
          : 'Mode Lokal hanya menyajikan ide kata kunci kualitatif (tanpa angka volume palsu). Verifikasi volume pencarian nyata di Google Keyword Planner, Search Console, atau YouTube Studio.',
      };

    case 'youtube-description':
      return {
        description: isEn
          ? `Learn ${topic} in a clear, practical way tailored for ${audience}.\n\nIn this video, we cover the core framework, common pitfalls to skip, and a repeatable workflow you can apply immediately in the ${niche} niche.\n\nResources & Links:\n- [Add your link here]\n\nThanks for watching! Subscribe for more grounded ${platform} tutorials.`
          : `Pelajari ${topic} secara runtut dan praktis khusus untuk ${audience}.\n\nDi video ini kita membahas kerangka dasar, kesalahan umum yang perlu dihindari, serta langkah kerja yang bisa langsung kamu terapkan di niche ${niche}.\n\nTautan & Referensi:\n- [Tambahkan tautan Anda di sini]\n\nTerima kasih sudah menonton! Jangan lupa subscribe untuk panduan ${platform} lainnya.`,
        timestamps: isEn
          ? [
              `00:00 Intro & why ${topic} matters`,
              '00:45 Common mistakes to avoid',
              '02:15 Step-by-step framework',
              '04:30 Practical example',
              '06:00 Recap & next steps',
            ]
          : [
              `00:00 Pembuka & pentingnya ${topic}`,
              '00:45 Kesalahan yang sering terjadi',
              '02:15 Kerangka langkah demi langkah',
              '04:30 Contoh penerapan nyata',
              '06:00 Ringkasan & langkah berikutnya',
            ],
        tags: [
          topic, `${topic} tutorial`, `${topic} pemula`, `cara ${topic}`, niche,
          platform, 'tips kreator', 'panduan praktis', 'edukasi konten', tagTopic,
          tagNiche, `${platform} tips`, 'belajar konten', 'strategi konten', 'indonesia',
        ],
        cta: isEn
          ? `Like if this breakdown saved you time, and subscribe for weekly ${niche} guides.`
          : `Klik Like jika panduan ini membantu, dan Subscribe untuk bahasan ${niche} berikutnya.`,
        pinnedComment: isEn
          ? `Which part of ${topic} feels trickiest right now? Drop it below and I will answer in the next video.`
          : `Bagian mana dari ${topic} yang paling sering bikin kamu mentok? Tulis di bawah supaya kita bahas di video berikutnya.`,
      };

    case 'script-writer': {
      const sections = isEn
        ? [
            { timecode: '00:00 - 00:10', heading: 'Opening Hook', visual: 'Close-up speaker or fast cut of the finished outcome.', voiceOver: `If you want better results with ${topic}, avoid starting with the wrong first step.`, onScreenText: cap(topic) },
            { timecode: '00:10 - 00:30', heading: 'Context & Problem', visual: 'Show the typical bottleneck on screen.', voiceOver: `Many ${audience} spend hours trying random tactics for ${topic} without a clear structure.`, onScreenText: 'Core problem' },
            { timecode: '00:30 - 01:15', heading: 'Step 1: Define the Goal', visual: 'Simple checklist graphic or notebook.', voiceOver: `First, pick one concrete outcome for your ${platform} audience in ${niche}.`, onScreenText: 'Step 1: One clear goal' },
            { timecode: '01:15 - 02:00', heading: 'Step 2: Apply the Framework', visual: 'Screen recording or real demo.', voiceOver: `Next, break the process into three short, repeatable actions that viewers can follow.`, onScreenText: 'Step 2: Simple workflow' },
            { timecode: '02:00 - 02:30', heading: 'Closing & CTA', visual: 'Return to speaker with concise recap card.', voiceOver: `Save this guide, try step one today, and comment your question about ${topic}.`, onScreenText: 'Save & Comment' },
          ]
        : [
            { timecode: '00:00 - 00:10', heading: 'Hook Pembuka', visual: 'Close-up pembicara atau cuplikan hasil akhir yang jelas.', voiceOver: `Kalau kamu ingin hasil lebih rapi dari ${topic}, jangan langsung lompat ke langkah terakhir.`, onScreenText: cap(topic) },
            { timecode: '00:10 - 00:30', heading: 'Masalah Utama', visual: 'Tampilkan kendala yang umum dialami di layar.', voiceOver: `Banyak ${audience} menghabiskan banyak waktu untuk ${topic} tanpa kerangka yang sederhana.`, onScreenText: 'Kendala umum' },
            { timecode: '00:30 - 01:15', heading: 'Langkah 1: Tetapkan Tujuan', visual: 'Tampilkan catatan atau checklist singkat.', voiceOver: `Pertama, tentukan satu tujuan spesifik yang paling dibutuhkan penonton ${platform} di niche ${niche}.`, onScreenText: 'Langkah 1: Satu tujuan' },
            { timecode: '01:15 - 02:00', heading: 'Langkah 2: Praktikkan Alur', visual: 'Rekam layar atau demonstrasi produk secara langsung.', voiceOver: `Kedua, pecah prosesnya menjadi tiga bagian pendek agar mudah diikuti dari awal sampai selesai.`, onScreenText: 'Langkah 2: Alur ringkas' },
            { timecode: '02:00 - 02:30', heading: 'Penutup & CTA', visual: 'Kembali ke pembicara dengan ringkasan teks.', voiceOver: `Simpan video ini, coba langkah pertama hari ini, dan tulis pertanyaanmu soal ${topic} di komentar.`, onScreenText: 'Simpan & Komentar' },
          ];
      return {
        title: isEn ? `Script: ${cap(topic)}` : `Naskah: ${cap(topic)}`,
        format: platform,
        openingHook: sections[0].voiceOver,
        sections,
        closingCta: sections[sections.length - 1].voiceOver,
        fullVoiceOver: sections.map((s) => s.voiceOver).join('\n\n'),
      };
    }

    case 'content-ideas':
      return {
        ideas: (isEn
          ? [
              { title: `${cap(topic)} for complete beginners`, format: 'Tutorial', pillar: 'Education', hook: 'Start here if you only have 10 minutes.', whyItFits: `Directly helps ${audience} take the first step.` },
              { title: `3 myths about ${topic}`, format: 'Short video', pillar: 'Authority', hook: 'Let us clear up this common confusion.', whyItFits: 'Encourages comments and debate.' },
              { title: `Behind the scenes: my ${niche} workflow`, format: 'Vlog / Reel', pillar: 'Relatability', hook: 'Here is how I actually do this day to day.', whyItFits: 'Builds trust through transparency.' },
              { title: `Checklist before starting ${topic}`, format: 'Carousel', pillar: 'Saveable value', hook: 'Do not hit publish before checking these 5 items.', whyItFits: 'Strong bookmark/save potential.' },
              { title: `Common mistake & simple fix`, format: 'Comparison', pillar: 'Education', hook: 'Fix this one detail to save time.', whyItFits: 'Easy to digest on mobile.' },
              { title: `Answering viewer questions on ${topic}`, format: 'Q&A', pillar: 'Community', hook: 'You asked this in the comments—here is the answer.', whyItFits: 'Deepens audience connection.' },
            ]
          : [
              { title: `Belajar ${cap(topic)} untuk pemula`, format: 'Tutorial', pillar: 'Edukasi', hook: 'Mulai dari sini kalau kamu baru pertama coba.', whyItFits: `Menjawab kebutuhan dasar ${audience}.` },
              { title: `3 kesalahpahaman soal ${topic}`, format: 'Video pendek', pillar: 'Otoritas', hook: 'Mari luruskan anggapan yang sering keliru ini.', whyItFits: 'Memicu diskusi sehat di komentar.' },
              { title: `Di balik layar: alur kerja ${niche}`, format: 'Vlog / Reels', pillar: 'Kedekatan', hook: 'Begini proses nyata saya saat mengerjakannya.', whyItFits: 'Membangun kepercayaan audiens.' },
              { title: `Checklist sebelum memulai ${topic}`, format: 'Carousel', pillar: 'Konten simpanan', hook: 'Cek 5 poin ini sebelum mulai produksi.', whyItFits: 'Cocok untuk disimpan sebagai referensi.' },
              { title: `Kesalahan umum & cara merapikannya`, format: 'Perbandingan', pillar: 'Edukasi', hook: 'Perbaiki satu bagian ini agar lebih efisien.', whyItFits: 'Mudah dipahami di layar HP.' },
              { title: `Jawab pertanyaan audiens seputar ${topic}`, format: 'Q&A', pillar: 'Komunitas', hook: 'Ini jawaban dari pertanyaan di kolom komentar.', whyItFits: 'Meningkatkan interaksi organik.' },
            ]),
      };

    case 'caption-copywriting':
      return {
        variants: isEn
          ? [
              { style: 'Soft Selling', headline: `A calmer way to handle ${topic}`, body: `Most ${audience} try to do everything at once. Focus on clarity first—then scale what actually works in ${niche}.`, cta: 'Explore the details via the link in bio when you are ready.' },
              { style: 'Hard Selling', headline: `Ready to simplify ${topic}?`, body: `Stop wasting hours guessing. Use a proven structure built for ${platform} creators and ${audience}.`, cta: 'Check the link now and start implementing today.' },
              { style: 'Storytelling', headline: `What changed when I simplified ${topic}`, body: `Early on, I overcomplicated every upload. The moment I wrote a short outline before filming, consistency became much easier.`, cta: 'Share your own lesson in the comments below.' },
              { style: 'Direct Promo', headline: `${cap(topic)} — Now Easier`, body: `Designed for ${audience} in ${niche} who want clear, actionable steps without fluff.`, cta: 'Save this post and tap the link to learn more.' },
            ]
          : [
              { style: 'Soft Selling', headline: `Cara lebih tenang menghadapi ${topic}`, body: `Banyak ${audience} mencoba mengerjakan semuanya sekaligus. Fokus rapikan langkah dasar dulu, baru kembangkan hal yang paling berdampak di ${niche}.`, cta: 'Cek info lengkap di bio kapan pun kamu siap.' },
              { style: 'Hard Selling', headline: `Saatnya merapikan ${topic} hari ini`, body: `Tidak perlu lagi menebak-nebak dari nol. Pakai struktur siap guna yang sudah dirancang untuk ${platform} dan kebutuhan ${audience}.`, cta: 'Klik tautan di bio sekarang dan langsung terapkan.' },
              { style: 'Storytelling', headline: `Perubahan kecil saat saya menyederhanakan ${topic}`, body: `Dulu proses produksi terasa berat karena semua ingin sempurna. Begitu saya mulai membuat kerangka pendek sebelum rekaman, ritme unggahan jauh lebih konsisten.`, cta: 'Ceritakan pengalaman kamu di kolom komentar.' },
              { style: 'Promosi Langsung', headline: `${cap(topic)} Lebih Praktis`, body: `Cocok untuk ${audience} di bidang ${niche} yang mencari panduan jelas tanpa bertele-tele.`, cta: 'Simpan postingan ini dan kunjungi tautan kami.' },
            ],
      };

    case 'affiliate-studio':
      return {
        hooks: isEn
          ? [
              `Honest check: is ${topic} actually worth it for ${audience}?`,
              `Before you buy ${topic}, pay attention to these 2 details.`,
              `Here is who SHOULD and SHOULD NOT pick ${topic}.`,
              `I tested ${topic} in a real ${niche} routine — here is what stood out.`,
            ]
          : [
              `Review jujur: apakah ${topic} benar-benar cocok untuk ${audience}?`,
              `Sebelum checkout ${topic}, perhatikan dulu 2 hal penting ini.`,
              `Ini tipe pengguna yang cocok dan kurang cocok memakai ${topic}.`,
              `Cerita pemakaian ${topic} untuk kebutuhan ${niche} sehari-hari.`,
            ],
        reviewOutline: isEn
          ? [
              `Brief context: what problem ${topic} aims to solve.`,
              'First impression & build quality / packaging.',
              'Real-world usage test in 2 everyday scenarios.',
              'Balanced pros and limitations.',
              'Clear recommendation & transparent affiliate disclosure.',
            ]
          : [
              `Konteks singkat: masalah apa yang dibantu oleh ${topic}.`,
              'Kesan pertama, kemasan, dan detail fisik.',
              'Uji pemakaian nyata pada 2 aktivitas harian.',
              'Kelebihan dan keterbatasan secara berimbang.',
              'Kesimpulan jujur & keterangan transparan tautan afiliasi.',
            ],
        promoScript: isEn
          ? `If you are looking for ${topic} in the ${niche} space, focus on fit rather than hype. Highlight what works well, mention one realistic trade-off, and invite viewers to check the current price and specs via the link in bio.`
          : `Kalau kamu sedang mencari ${topic} untuk kebutuhan ${niche}, fokuslah pada kecocokan fungsi bukan sekadar klaim. Sampaikan keunggulan yang benar-benar terasa, sebutkan catatan kekurangan secara jujur, lalu arahkan penonton mengecek detail dan harga terbaru melalui tautan di bio.`,
        shortCaption: isEn
          ? `Honest breakdown of ${topic} for ${audience}. Check specs and current availability via the link in bio. (Affiliate link)`
          : `Ulasan ringkas ${topic} untuk ${audience}. Cek spesifikasi dan harga terbaru lewat tautan di bio. (Tautan afiliasi)`,
        pros: isEn
          ? ['Addresses a clear daily need', 'Practical to integrate into routine', 'Transparent comparison helps buyers decide', 'Easy to demonstrate visually']
          : ['Menjawab kebutuhan harian yang jelas', 'Mudah dijelaskan lewat demo visual', 'Cocok dibandingkan dengan alternatif sekelasnya', 'Membantu calon pembeli menilai sebelum membeli'],
        consNotes: isEn
          ? ['Verify current price and stock before recommending', 'Avoid exaggerating results beyond real testing', 'Always disclose affiliate links clearly']
          : ['Pastikan stok dan harga terbaru sebelum promosi', 'Jangan melebih-lebihkan manfaat di luar pengujian nyata', 'Selalu cantumkan keterangan tautan afiliasi'],
        ctaList: isEn
          ? ['Check the latest price via the link in bio.', 'Save this review before deciding.', 'Ask in the comments if you want a comparison.']
          : ['Cek detail dan harga terbaru melalui tautan di bio.', 'Simpan ulasan ini sebagai referensi sebelum membeli.', 'Tanya di komentar kalau ingin perbandingan produk.'],
      };

    case 'article-generator':
      return {
        seoTitle: isEn ? `${cap(topic)}: Practical Guide for ${audience}`.slice(0, 60) : `Panduan ${cap(topic)} untuk ${audience}`.slice(0, 60),
        metaDescription: isEn
          ? `Learn practical steps, common pitfalls, and an actionable checklist for ${topic} in ${niche}. Clear guide built for ${audience}.`.slice(0, 158)
          : `Pelajari langkah praktis, kesalahan umum, dan checklist ${topic} di bidang ${niche}. Panduan ringkas untuk ${audience}.`.slice(0, 158),
        slug: slugifyUrl(topic) || 'panduan-konten',
        outline: isEn
          ? [
              `Introduction: Why ${topic} Matters Today`,
              `Key Fundamentals of ${topic}`,
              `Step-by-Step Guide for ${audience}`,
              `Common Mistakes to Avoid`,
              `Practical Checklist Before Publishing`,
              `Frequently Asked Questions`,
            ]
          : [
              `Pendahuluan: Mengapa ${topic} Penting`,
              `Dasar-Dasar ${topic} yang Perlu Dipahami`,
              `Langkah Praktis untuk ${audience}`,
              `Kesalahan Umum yang Sebaiknya Dihindari`,
              `Checklist Ringkas Sebelum Publikasi`,
              `Pertanyaan yang Sering Diajukan`,
            ],
        articleMarkdown: isEn
          ? `## Introduction: Why ${cap(topic)} Matters\n\nApproaching **${topic}** with a clear plan saves time and improves consistency for ${audience} in the ${niche} space. Instead of chasing every tactic at once, start with a repeatable workflow.\n\n## Core Fundamentals\n\n- Define one clear objective per piece of content.\n- Focus on a real question your audience asks.\n- Keep formatting readable on mobile screens.\n\n## Step-by-Step Guide\n\n1. **Research Your Angle:** Review comments, FAQs, and real customer conversations.\n2. **Draft a Simple Structure:** Hook, main value points, example, and clear call to action.\n3. **Edit for Clarity:** Remove filler sentences so readers reach the answer quickly.\n\n## Common Mistakes to Avoid\n\n- Trying to speak to everyone instead of ${audience}.\n- Skipping the proofreading or visual thumbnail check.\n- Relying on unverified numbers instead of testing real output.\n\n## Conclusion\n\nStart small, publish consistently, and refine your ${topic} process using real feedback from your audience.`
          : `## Pendahuluan: Mengapa ${cap(topic)} Penting\n\nMengerjakan **${topic}** dengan rencana yang jelas membantu ${audience} di niche ${niche} menghemat waktu dan menjaga konsistensi. Daripada mencoba semua cara sekaligus, mulailah dari alur kerja yang sederhana dan mudah diulang.\n\n## Dasar-Dasar yang Perlu Dipahami\n\n- Tetapkan satu tujuan utama pada setiap konten.\n- Jawab pertanyaan nyata yang sering muncul dari audiens.\n- Jaga paragraf tetap ringkas agar nyaman dibaca di ponsel.\n\n## Langkah Praktis\n\n1. **Tentukan Sudut Bahasan:** Lihat komentar, pertanyaan pelanggan, dan catatan riset Anda.\n2. **Susun Kerangka Sederhana:** Hook, poin inti, contoh nyata, dan ajakan bertindak (CTA).\n3. **Sunting dengan Rapi:** Hapus kalimat berulang agar pembaca langsung mendapatkan jawaban.\n\n## Kesalahan Umum yang Perlu Dihindari\n\n- Menargetkan semua orang alih-alih fokus pada ${audience}.\n- Mengabaikan keterbacaan judul dan tampilan visual pendukung.\n- Menggunakan klaim berlebihan tanpa pengujian nyata.\n\n## Kesimpulan\n\nMulailah dari langkah kecil, evaluasi respons nyata audiens Anda, dan perbaiki kualitas ${topic} secara bertahap.`,
        faqs: isEn
          ? [
              { question: `Who is this ${topic} guide for?`, answer: `It is tailored for ${audience} working in ${niche}.` },
              { question: `How often should I review my ${topic} workflow?`, answer: 'Review it after every few uploads using real audience feedback.' },
              { question: `Can I adapt this for ${platform}?`, answer: `Yes, shorten the headings into hooks and visual slides suited to ${platform}.` },
              { question: 'Where should I verify search demand?', answer: 'Use Google Search Console, Google Trends, or platform studio insights.' },
            ]
          : [
              { question: `Siapa yang cocok menerapkan panduan ${topic} ini?`, answer: `Panduan ini disusun khusus untuk ${audience} di bidang ${niche}.` },
              { question: 'Seberapa sering alur kerja perlu dievaluasi?', answer: 'Evaluasi setelah beberapa kali publikasi berdasarkan respons nyata audiens.' },
              { question: `Apakah bisa diadaptasi untuk ${platform}?`, answer: `Bisa, cukup ringkas setiap subjudul menjadi hook dan poin visual untuk ${platform}.` },
              { question: 'Di mana memverifikasi volume pencarian?', answer: 'Gunakan Google Search Console, Google Trends, atau analitik resmi platform.' },
            ],
      };

    case 'visual-prompt':
      return {
        prompts: [
          {
            label: 'Editorial Studio',
            promptId: `Foto editorial modern bertema ${topic} di lingkungan ${niche}, pencahayaan jendela alami yang lembut, komposisi rapi dengan ruang kosong untuk judul, detail tajam.`,
            promptEn: `Modern editorial photograph depicting ${topic} in a ${niche} setting, soft directional natural window lighting, clean composition with negative space for headline typography, 35mm lens, sharp focus.`,
            negativePrompt: 'text, watermark, blurry, distorted hands, oversaturated neon, clutter',
            aspectRatio: platform === 'TikTok' || platform === 'YouTube Shorts' ? '9:16' : '16:9',
          },
          {
            label: 'Minimalist Product / Desk',
            promptId: `Tampilan studio minimalis untuk ${topic}, permukaan batu gelap matte, cahaya samping halus aksen biru-cyan lembut, kualitas komersial.`,
            promptEn: `Minimalist studio photography representing ${topic}, dark matte slate surface, soft side lighting with subtle indigo and cyan rim highlights, commercial grade, shallow depth of field.`,
            negativePrompt: 'text overlay, logo, grainy, messy background, harsh flash',
            aspectRatio: '16:9',
          },
          {
            label: 'Documentary Lifestyle',
            promptId: `Gaya dokumenter realistis menunjukkan aktivitas ${topic} oleh ${audience}, suasana autentik hangat, kedalaman ruang natural.`,
            promptEn: `Candid documentary-style shot showing ${topic} workflow for ${audience}, authentic studio ambiance, natural shadows, muted color grading, Leica aesthetic.`,
            negativePrompt: 'plastic skin, artificial glare, watermark, low resolution',
            aspectRatio: platform === 'Instagram' ? '4:5' : '16:9',
          },
          {
            label: 'Cinematic B-Roll Video',
            promptId: `Gerakan kamera slow dolly-in ke objek utama bertema ${topic}, pencahayaan atmosfer halus, fokus berpindah mulus untuk klip pembuka video.`,
            promptEn: `Smooth slow dolly-in video shot focusing on a subject related to ${topic}, gentle atmospheric lighting, crisp rack focus, cinematic color grading, steady camera movement.`,
            negativePrompt: 'shaky camera, flicker, text, watermark, abrupt cuts',
            aspectRatio: platform === 'TikTok' || platform === 'YouTube Shorts' ? '9:16' : '16:9',
          },
        ],
      };

    case 'content-repurposing':
      return {
        youtubeScriptIntro: isEn
          ? `Welcome back! Today we are breaking down ${topic} in a clear workflow built for ${audience}. Stay until the end for the quick checklist you can reuse.`
          : `Halo! Hari ini kita bahas ${topic} dengan alur praktis untuk ${audience}. Simak sampai akhir untuk checklist yang bisa langsung kamu pakai ulang.`,
        shortVideoScript: isEn
          ? `Hook: Stop overthinking ${topic}.\nPoint 1: Pick one clear goal.\nPoint 2: Share one real example.\nPoint 3: End with one direct CTA.\nFollow for more ${niche} tips!`
          : `Hook: Jangan bikin ${topic} terlalu rumit.\nPoin 1: Pilih satu tujuan jelas.\nPoin 2: Berikan satu contoh nyata.\nPoin 3: Tutup dengan satu CTA sederhana.\nIkuti untuk tips ${niche} lainnya!`,
        instagramCarousel: isEn
          ? [
              `Slide 1: ${cap(topic)} — Simple Guide`,
              `Slide 2: Why ${audience} often get stuck`,
              'Slide 3: Step 1 — Define the core problem',
              'Slide 4: Step 2 — Keep the format focused',
              'Slide 5: Step 3 — Review & publish consistently',
              'Slide 6: Save this carousel for later',
            ]
          : [
              `Slide 1: Panduan Ringkas ${cap(topic)}`,
              `Slide 2: Alasan ${audience} sering merasa mentok`,
              'Slide 3: Langkah 1 — Fokus pada satu masalah utama',
              'Slide 4: Langkah 2 — Pilih format yang mudah diikuti',
              'Slide 5: Langkah 3 — Evaluasi dan publikasikan rutin',
              'Slide 6: Simpan carousel ini untuk referensi',
            ],
        threadPosts: isEn
          ? [
              `1/ A simple way to approach ${topic} without burnout:`,
              `2/ Start by writing the audience question before opening your editor.`,
              `3/ Keep one strong example instead of five vague theories.`,
              `4/ Cut any sentence that does not move the idea forward.`,
              `5/ Save this thread and share one tip that helped you in ${niche}.`,
            ]
          : [
              `1/ Cara sederhana mengerjakan ${topic} tanpa kewalahan:`,
              `2/ Tulis dulu pertanyaan audiens sebelum membuka editor.`,
              `3/ Gunakan satu contoh nyata ketimbang lima teori panjang.`,
              `4/ Potong kalimat yang tidak menambah nilai.`,
              `5/ Simpan utas ini dan bagikan tips ${niche} versimu.`,
            ],
        linkedinPost: isEn
          ? `Many teams overcomplicate ${topic}.\n\nHere is the lightweight framework we use for ${audience}:\n• Clarify the single problem\n• Document one concrete example\n• Share a repeatable checklist\n\nConsistency beats complexity. How do you structure ${topic} in your workflow?`
          : `Banyak kreator dan tim UMKM terlalu memperumit ${topic}.\n\nKerangka ringan yang bisa dicoba untuk ${audience}:\n• Perjelas satu masalah utama\n• Dokumentasikan satu contoh nyata\n• Bagikan checklist yang mudah diulang\n\nKonsistensi selalu lebih berdampak daripada kerumitan. Bagaimana alur ${topic} versi tim Anda?`,
        blogSummary: isEn
          ? `This summary introduces ${topic} for ${audience} in ${niche}, outlining three practical steps to plan, produce, and review content consistently across ${platform}.`
          : `Ringkasan ini memperkenalkan ${topic} bagi ${audience} di niche ${niche}, mencakup tiga langkah praktis untuk merencanakan, memproduksi, dan mengevaluasi konten secara konsisten di ${platform}.`,
      };

    case 'competitor-analysis': {
      const notes = input.extra?.trim() || topic;
      return {
        strengths: isEn
          ? [
              `Input analyzed: "${notes.slice(0, 90)}"`,
              'Check whether the competitor title states a concrete benefit or number.',
              'Observe if their niche focus matches a clearly defined audience segment.',
            ]
          : [
              `Catatan yang dianalisis: "${notes.slice(0, 90)}"`,
              'Perhatikan apakah judul kompetitor langsung menyebut manfaat atau angka spesifik.',
              'Amati apakah fokus niche mereka menyasar segmen audiens yang jelas.',
            ],
        gaps: isEn
          ? [
              'Opportunity to explain the topic more clearly for local or beginner audiences.',
              'Opportunity to add real templates, checklists, or step-by-step screenshots.',
              'Opportunity to present a more honest pros-and-cons comparison.',
            ]
          : [
              'Peluang menjelaskan topik lebih membumi untuk audiens lokal dan pemula.',
              'Peluang melengkapi konten dengan checklist atau contoh langkah nyata.',
              'Peluang menampilkan perbandingan kelebihan & kekurangan yang lebih jujur.',
            ],
        titleImprovements: isEn
          ? [
              `${cap(topic)}: Honest Guide for ${audience}`,
              `What Others Skip About ${cap(topic)}`,
              `Simple Step-by-Step ${cap(topic)} Checklist`,
              `Before You Try ${cap(topic)}, Compare These Options`,
              `${cap(topic)} Breakdown in 5 Practical Steps`,
            ]
          : [
              `${cap(topic)}: Panduan Jujur untuk ${audience}`,
              `Hal Penting Tentang ${cap(topic)} yang Sering Dilewatkan`,
              `Checklist Praktis ${cap(topic)} Langkah demi Langkah`,
              `Sebelum Coba ${cap(topic)}, Bandingkan Poin Ini`,
              `Bedah ${cap(topic)} dalam 5 Langkah Mudah`,
            ],
        thumbnailSuggestions: isEn
          ? [
              'Use at most 2–4 high-contrast words on a clean background.',
              'Avoid cluttering multiple small icons or tiny text.',
              'Show one clear visual focal point that complements the title.',
              'Keep brand typography and accent color consistent across uploads.',
            ]
          : [
              'Gunakan maksimal 2–4 kata kontras tinggi di latar yang bersih.',
              'Hindari menumpuk banyak ikon kecil atau teks terlalu rapat.',
              'Tampilkan satu fokus visual yang melengkapi judul.',
              'Pertahankan font dan warna aksen brand secara konsisten.',
            ],
        actionPlan: isEn
          ? [
              'Paste 3–5 real competitor titles into this tool or enable Gemini AI for deeper comparison.',
              'Pick one clear differentiation angle (simplicity, honesty, or local context).',
              'Draft a sharper title + clean thumbnail concept before filming.',
              'Publish and track real CTR and retention inside your own platform studio.',
            ]
          : [
              'Masukkan 3–5 judul kompetitor nyata atau aktifkan Gemini AI untuk analisis lebih mendalam.',
              'Pilih satu pembeda utama (kesederhanaan, kejujuran review, atau konteks lokal).',
              'Rancang judul lebih tajam dan konsep thumbnail bersih sebelum produksi.',
              'Pantau CTR dan retensi nyata langsung di studio analitik platform Anda.',
            ],
      };
    }

    case 'trend-radar':
      return {
        angles: (isEn
          ? [
              { topic: `${cap(topic)} simplified`, angle: 'Explain complex updates in 60 seconds', platformFit: platform, urgencyNote: 'Evergreen & adaptable' },
              { topic: `Beginner checklist for ${niche}`, angle: 'Actionable saveable post', platformFit: 'Instagram / TikTok', urgencyNote: 'Seasonal / recurring' },
              { topic: `Myth vs fact: ${topic}`, angle: 'Debunk common assumptions', platformFit: 'YouTube Shorts / Threads', urgencyNote: 'High discussion potential' },
              { topic: `Real tool comparison`, angle: 'Side-by-side practical comparison', platformFit: 'YouTube / Blog', urgencyNote: 'Verify current versions' },
              { topic: `Behind-the-scenes ${niche}`, angle: 'Show authentic daily workflow', platformFit: 'TikTok / Reels', urgencyNote: 'Evergreen trust builder' },
              { topic: `Q&A from audience comments`, angle: 'Turn viewer questions into episodes', platformFit: 'YouTube / LinkedIn', urgencyNote: 'Ongoing series' },
            ]
          : [
              { topic: `Ringkasan cepat ${cap(topic)}`, angle: 'Jelaskan isu utama dalam 60 detik', platformFit: platform, urgencyNote: 'Evergreen & fleksibel' },
              { topic: `Checklist pemula ${niche}`, angle: 'Konten praktis yang mudah disimpan', platformFit: 'Instagram / TikTok', urgencyNote: 'Relevan sepanjang tahun' },
              { topic: `Mitos vs fakta: ${topic}`, angle: 'Luruskan anggapan umum secara santai', platformFit: 'YouTube Shorts / Threads', urgencyNote: 'Memicu diskusi sehat' },
              { topic: 'Perbandingan alat / metode', angle: 'Bandingkan opsi nyata berdampingan', platformFit: 'YouTube / Blog', urgencyNote: 'Cek versi & harga terbaru' },
              { topic: `Di balik layar ${niche}`, angle: 'Bagikan proses produksi apa adanya', platformFit: 'TikTok / Reels', urgencyNote: 'Membangun kepercayaan' },
              { topic: 'Q&A komentar audiens', angle: 'Ubah pertanyaan penonton jadi seri rutin', platformFit: 'YouTube / LinkedIn', urgencyNote: 'Berkelanjutan' },
            ]),
        dataSourceNotice: isEn
          ? 'No fabricated live trend percentages are displayed here. To verify real-time rising topics, check Google Trends, TikTok Creative Center, and YouTube Studio Inspiration directly.'
          : 'Aplikasi ini tidak menampilkan angka tren atau persentase lonjakan palsu. Untuk memverifikasi tren real-time, periksa langsung Google Trends, TikTok Creative Center, dan YouTube Studio Inspiration.',
      };

    default:
      return {
        message: isEn
          ? `Local draft prepared for "${topic}".`
          : `Draf lokal disiapkan untuk "${topic}".`,
      };
  }
}
