import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const basePath = process.env.GITHUB_PAGES === 'true' ? '/Creator-studio-Ai/' : '/';

export default defineConfig(() => {
  return {
    base: basePath,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png', 'pwa-maskable-512x512.png'],
        manifest: {
          id: basePath,
          name: 'Creator Studio AI',
          short_name: 'CreatorAI',
          description: 'Free all-in-one platform for content creators, YouTubers, TikTokers, bloggers, affiliate marketers, and UMKM.',
          theme_color: '#4F46E5',
          background_color: '#0B1120',
          display: 'standalone',
          orientation: 'any',
          start_url: basePath,
          scope: basePath,
          lang: 'id',
          icons: [
            {
              src: `${basePath}pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${basePath}pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${basePath}pwa-maskable-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallback: `${basePath}index.html`,
          navigateFallbackDenylist: [/^\/api\//, /^\/ads\.txt$/, /^\/robots\.txt$/, /^\/sitemap\.xml$/, /^\/uploads\//],
        },
        devOptions: {
          enabled: true,
          type: 'module',
        },
      }),

    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'react-router-dom', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': new URL('.', import.meta.url).pathname,
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
