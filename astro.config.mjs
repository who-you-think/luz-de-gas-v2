// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  base:   isProd ? '/v2' : '/',
  outDir: isProd ? './dist/v2' : './dist',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'ca', 'en'],
    routing: {
      prefixDefaultLocale: true,
    },
  },
  redirects: {
    '/es/about': '/es',
    '/ca/about': '/ca',
    '/en/about': '/en',
    '/es/agenda': '/es',
    '/es/venues': '/es',
    '/es/heritage': '/es',
    '/contents': '/es',
    '/contents-about': '/es',
    '/contents-calendario': '/es',
    '/contents-icons': '/es',
    '/new': '/es'
  },
  image: {
    remotePatterns: [{ protocol: 'https' }],
  },
});
