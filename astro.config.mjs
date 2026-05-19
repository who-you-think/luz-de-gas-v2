// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const isProd = process.env.NODE_ENV === 'production';

export default defineConfig({
  base:   isProd ? '/v2' : '/',
  outDir: isProd ? './dist/v2' : './dist',
  server: { host: '127.0.0.1' },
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
  image: {
    remotePatterns: [{ protocol: 'https' }],
  },
});
