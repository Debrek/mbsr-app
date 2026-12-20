import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import basicSsl from '@vitejs/plugin-basic-ssl';

// base: './' → die gebaute App funktioniert unter jeder Adresse,
// z. B. https://<name>.github.io/mbsr-app/ (Routing läuft über #/…).
//
// `npm run handy` startet den Server mit HTTPS (selbst signiert), damit
// Sperrbildschirm-Steuerung & Co. auch beim Test im WLAN auf dem iPhone gehen.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [svelte(), ...(mode === 'handy' ? [basicSsl()] : [])],
}));
