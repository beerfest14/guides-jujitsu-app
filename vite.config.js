import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// base: './' (chemins relatifs) pour que le site fonctionne quel que soit
// le nom du dépôt GitHub, sans configuration supplémentaire.
export default defineConfig({
  base: './',
  define: {
    __DATE_VERSION__: JSON.stringify(new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' })),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/*.png'],
      manifest: {
        name: 'Guides Jujitsu — École de Jujitsu Self Défense Merville',
        short_name: 'Guides Jujitsu',
        description: 'Guides techniques de passage de grades — consultation hors-ligne',
        theme_color: '#1C2C5B',
        background_color: '#F2F1EC',
        display: 'standalone',
        start_url: './',
        scope: './',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Seuls l'application et data.json sont installés d'un bloc : la mise à jour
        // est ainsi rapide et fiable sur téléphone. Les images sont mises en cache
        // ensuite, en tâche de fond (voir src/lib/miseAJour.js).
        // Une image modifiée doit donc changer de nom de fichier.
        globPatterns: ['**/*.{js,css,html,svg,png,json}'],
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/images\/.*\.webp$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-guides',
              expiration: { maxEntries: 1500, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
})
