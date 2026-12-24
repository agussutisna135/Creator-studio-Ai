# Creator Studio AI — Free All-in-One Creator Platform

Platform web gratis untuk content creator, YouTuber, TikToker, blogger, affiliate marketer, dan UMKM. Seluruh fitur dapat digunakan tanpa akun/login, tanpa paywall, dan mendukung instalasi PWA di Android maupun desktop.

## Fitur Utama

- **14 Generator AI + Mode Lokal**: AI Content Generator, SEO Title Generator, Hashtag Generator, Keyword Research, YouTube Description Generator, Script Writer, Content Idea Generator, Trend Radar, Competitor Analysis, Caption & Copywriting, Affiliate Studio, Article Generator, AI Image & Video Prompt, dan Content Repurposing.
- **Editor & Produksi Lokal**: Thumbnail Studio (Canvas drag-and-drop, template, upload foto/logo, filter, layer, ekspor PNG/JPG), Voice Over Studio (Web Speech), Subtitle Studio (SRT/VTT), Teleprompter (auto-scroll & mirror mode).
- **Perencanaan & Arsip**: Content Planner (kalender & daftar), Analytics Calculator (CTR, Engagement Rate, RPM simulator), Brand Kit, Content Library (IndexedDB + backup/restore JSON).
- **AI Assistant**: Chat khusus kreator dengan Gemini API di backend + panduan cepat lokal.
- **Monetisasi Transparan**: Google AdSense Manager (`Publisher ID`, `Slot ID`, `ads.txt` dinamis) dan Direct Advertising Manager (upload banner, jadwal, status, statistik tayangan & klik nyata), ditambah halaman publik **Advertise With Us**.
- **Admin Dashboard (`/admin`)**: Autentikasi aman di backend (`scrypt` + token HMAC Bearer), statistik nyata, kelola campaign iklan, permintaan pengiklan, paket iklan, template konten, konfigurasi model AI, dan pengaturan situs.
- **SEO & PWA**: Route terpisah untuk setiap tool (`/tools/:slug`), meta title/description/OpenGraph/canonical dinamis, `/sitemap.xml`, `/robots.txt`, `/ads.txt`, serta manifest & service worker PWA.

## Menjalankan Aplikasi

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm start
```

Server berjalan di port `3000` (`server.ts`). Di mode pengembangan, Express memasang middleware Vite otomatis; di mode produksi, Express menyajikan hasil `dist/`.

## Konfigurasi Environment (`.env`)

Salin `.env.example` menjadi `.env` atau atur melalui **Settings > Secrets** di platform hosting Anda:

| Variabel | Keterangan |
| :--- | :--- |
| `GEMINI_API_KEY` | API key Gemini untuk backend (`server/gemini.ts`). Jangan pernah ditaruh di frontend. |
| `APP_URL` | URL publik website untuk canonical URL, `sitemap.xml`, dan `robots.txt`. |
| `ADMIN_PASSWORD` | Opsional. Jika diisi, password ini selalu digunakan untuk login ke `/admin`. Jika kosong, kunjungan pertama ke `/admin` akan menampilkan formulir pembuatan password admin awal. |
| `SESSION_SECRET` | Opsional. Secret untuk tanda tangan HMAC token sesi admin (otomatis dibuat acak di memori bila kosong). |

## Panduan Gemini API

Seluruh panggilan AI dilakukan melalui backend (`server/gemini.ts`) menggunakan SDK `@google/genai` (Interactions API `ai.interactions.create` dengan `store: false`).

- Model default: `gemini-helium` (dapat diganti ke `gemini-3.5-flash-lite` melalui Admin Dashboard).
- Jika `GEMINI_API_KEY` belum diisi atau terjadi kendala kuota, backend mengirim status error yang jujur dan pengguna tetap dapat menekan **Generate Mode Lokal** tanpa mengarang data tren atau volume pencarian palsu.

## Panduan Database & Penyimpanan

1. **Sisi Pengguna (Local-First)**:
   - Preferensi tema, bahasa, favorit, dan riwayat singkat disimpan di `localStorage`.
   - Proyek tersimpan, jadwal Content Planner, dan Brand Kit disimpan di **IndexedDB** (`creator_studio_ai_db`).
   - Tersedia fitur **Backup JSON & Restore** di `/tools/library`.
2. **Sisi Server (`./data/store.json` & `./data/uploads/`)**:
   - Secara default backend menyimpan pengaturan situs, AdSense, iklan langsung, permintaan sponsor, paket, template, hash password admin, dan statistik nyata ke `./data/store.json`.
   - Banner iklan yang diunggah disimpan di `./data/uploads/` dengan nama UUID aman dan validasi tipe gambar.
   - Untuk skala produksi multi-instance (mis. Cloud Run horizontal scaling), ganti lapisan baca/tulis pada `server/store.ts` dengan database persisten seperti PostgreSQL (Cloud SQL), Firestore, atau Supabase dan simpan file banner di Cloud Storage / S3.

## Panduan Google AdSense & Iklan Langsung

1. Masuk ke `/admin` dan buka tab **AdSense**.
2. Isi **Publisher ID** (contoh: `ca-pub-1234567890123456`) dan **Slot ID** untuk posisi `header`, `sidebar`, `inFeed`, `toolBottom`, atau `footer`.
3. Perbarui isi **`ads.txt`** lalu simpan. File akan otomatis aktif di alamat `/ads.txt`.
4. Centang **Aktifkan penayangan slot Google AdSense** setelah akun AdSense Anda disetujui.
5. Untuk sponsor langsung, gunakan tab **Direct Ads** untuk menambah campaign, mengunggah banner, mengatur tanggal tayang, dan memantau jumlah tayangan/klik nyata.

## Keamanan yang Diterapkan

- `GEMINI_API_KEY` hanya diakses di backend dan tidak pernah dikirim ke browser.
- Password admin di-hash dengan `crypto.scryptSync` + salt acak dan diverifikasi dengan `crypto.timingSafeEqual`.
- Token sesi admin (`Authorization: Bearer`) hanya disimpan di memori React, bukan `localStorage`.
- URL tujuan iklan dan tautan divalidasi hanya menerima skema `http:` / `https:`.
- File banner upload divalidasi format MIME, batas ukuran 2 MB, dan dibatasi ketat di dalam direktori `data/uploads/`.


## Deploy ke GitHub Pages

Repository ini dapat menampilkan frontend statis di GitHub Pages. Workflow ada di
`.github/workflows/deploy.yml` dan membangun aplikasi dengan `GITHUB_PAGES=true`.
Setelah push ke branch `main`, buka **Settings → Pages** dan pilih **GitHub Actions**
sebagai Build and deployment source.

URL project:
`https://agussutisna135.github.io/Creator-studio-Ai/`

GitHub Pages hanya menjalankan file statis. Karena itu fitur yang membutuhkan Express/API
(seperti Gemini AI server, login/admin, statistik server, pengelolaan iklan, dan upload
banner) tidak aktif hanya dengan GitHub Pages. Generator Mode Lokal dan fitur yang
memproses data di browser tetap dapat digunakan.

Untuk mengaktifkan API, deploy `server.ts` ke layanan Node.js terpisah, atur
`GEMINI_API_KEY` sebagai secret di layanan backend, izinkan CORS untuk domain GitHub Pages,
lalu set `VITE_API_BASE_URL` ke URL backend saat proses build frontend. Jangan pernah
menaruh `GEMINI_API_KEY` di variabel `VITE_*` atau source frontend.
