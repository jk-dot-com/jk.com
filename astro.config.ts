import { defineConfig, fontProviders } from 'astro/config';
import { fileURLToPath } from 'node:url';
import cloudflare from '@astrojs/cloudflare';
import svelte from '@astrojs/svelte';
import tailwindcss from '@tailwindcss/vite';
import emdash from 'emdash/astro';
import { d1, r2 } from '@emdash-cms/cloudflare';

const cloudflareAdapterOptions: Parameters<typeof cloudflare>[0] & { compatibilityDate: string } = {
  // Keep this date in sync with `wrangler.jsonc`'s `compatibility_date`.
  compatibilityDate: '2026-04-01',
  imageService: 'passthrough',
};

// https://astro.build/config
export default defineConfig({
  output: 'server',

  adapter: cloudflare(cloudflareAdapterOptions),

  integrations: [
    svelte(),
    // emdash({
      // database: d1({ binding: 'jk_emdash' }),
      // storage: r2({ binding: 'jk_media' }),
    // }),
  ],

  // Astro 7: JSX-style whitespace compression is now the default.
  // 'jsx' strips inter-element whitespace; use false to keep all whitespace.
  compressHTML: 'jsx',

  // Vite 8 (bundled with Astro 7) — Rolldown Rust bundler enabled by default
  vite: {
    // Footer "BUILD:" date; without this a production build shows LOCAL.
    define: {
      'import.meta.env.PUBLIC_BUILD_DATE': JSON.stringify(
        process.env.PUBLIC_BUILD_DATE || new Date().toISOString().slice(0, 10)
      ),
    },
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        $lib: fileURLToPath(new URL('./src/lib', import.meta.url)),
      },
    },
  },

  // Built-in Fonts API
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Space Grotesk',
      fallbacks: ['system-ui', 'sans-serif'],
      cssVariable: '--font-space-grotesk',
      weights: [300, 400, 500, 600, 700],
      styles: ['normal'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      fallbacks: ['monospace'],
      cssVariable: '--font-jetbrains-mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
    },
  ],

  site: 'https://jaysonknight.com',
});
