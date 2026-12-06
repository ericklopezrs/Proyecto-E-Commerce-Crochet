// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro';
import idiomasConfig from './src/i18n/idiomas.json' with { type: 'json' };

// Colores de la marca: los mismos tokens que están en src/styles/App.css (:root)
const COLOR_PRIMARIO = '#7951a6'; // --color-header (barra del celular = header)
const COLOR_FONDO = '#f1f5f9';    // --color-fondo (fondo de la tienda)

export default defineConfig({
  site: 'https://proyecto-e-commerce-crochet.vercel.app',
  output: 'server',

  // Multi-idioma: los idiomas salen de src/i18n/idiomas.json
  // (hoy: defaultLocale 'es', locales ['es', 'en']).
  // El idioma por defecto va sin prefijo (/carrito) y los demás con el suyo (/en/carrito).
  i18n: {
    defaultLocale: idiomasConfig.porDefecto,
    locales: Object.keys(idiomasConfig.idiomas),
    routing: {
      prefixDefaultLocale: false,
    },
  },

  integrations: [
    react(),
    AstroPWA({
      registerType: 'autoUpdate',
      strategies: 'buildSW',
      includeAssets: ['iconocrochet.ico', 'icons/apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'Peluches Crochet — Tienda de amigurumis',
        short_name: 'Peluches Crochet',
        description: 'Tienda en línea de peluches tejidos a mano.',
        lang: 'es',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: COLOR_PRIMARIO,
        background_color: COLOR_FONDO,
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        screenshots: [
          { src: '/capturas/tienda_escritorio.png', sizes: '2196x2196', type: 'image/png', form_factor: 'wide', label: 'Catálogo en escritorio' },
          { src: '/capturas/tienda_celular.png', sizes: '1179x2556', type: 'image/png', label: 'Catálogo en celular' },
        ],
      },
      buildSW: {
        swSrc: 'src/sw.js',
        globPatterns: ['**/*.{css,js,svg,png,ico,webp,woff2}'],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  adapter: vercel(),
});