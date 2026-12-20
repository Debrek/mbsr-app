import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import basicSsl from '@vitejs/plugin-basic-ssl';
import { VitePWA } from 'vite-plugin-pwa';
import { config } from './src/config.ts';

// `npm run handy` startet den Server mit HTTPS (selbst signiert) für Tests im Heimnetz.
export default defineConfig(({ mode }) => ({
  base: '/', // die App liegt direkt unter https://mbsr-lorch.de/
  plugins: [
    svelte(),
    // App-Name aus src/config.ts auch in index.html (Home-Bildschirm auf dem iPhone)
    { name: 'app-name', transformIndexHtml: (html) => html.replaceAll('%APP_NAME%', config.appName) },
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt', // Updates spielt src/pwa.ts sanft ein
      injectRegister: false,
      manifest: {
        name: config.appName,
        short_name: config.appName,
        description: 'Angeleitete Achtsamkeitsübungen zum Anhören – auch offline.',
        lang: 'de',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#4A6349',
        background_color: '#F6F1E7',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          // Kreise liegen ganz in der Sicherheitszone → Android darf das Symbol rund/eckig zuschneiden
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        // App-Hülle immer speichern – Audio nie automatisch, nur auf Wunsch.
        // Der Verwaltungsbereich (AdminApp-…, admin.svelte-…, Kursinfo-Editor) braucht ohnehin Internet: nicht vorab laden.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/audio/**', '**/AdminApp-*', '**/admin.svelte-*', '**/CourseInfoEditor-*', '**/*-cyrillic*', '**/*-greek*', '**/*-vietnamese*'],
      },
      devOptions: { enabled: false },
    }),
    ...(mode === 'handy' ? [basicSsl()] : []),
  ],
}));
