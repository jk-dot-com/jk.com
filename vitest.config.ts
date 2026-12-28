import { defineConfig } from 'vitest/config';
import astroConfig from './astro.config.ts';
import { fileURLToPath } from 'node:url';

const site = astroConfig.site;
const resolvedSite = site ? JSON.stringify(site) : undefined;
const cloudflareWorkersStubPath = fileURLToPath(
  new URL('./src/test/cloudflare-workers.stub.ts', import.meta.url)
);

export default defineConfig({
  // Bake in import.meta.env.SITE so og.ts resolves SITE_ORIGIN correctly in tests.
  define: resolvedSite
    ? {
        'import.meta.env.SITE': resolvedSite,
      }
    : {},
  test: {
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['cobertura', 'text'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx,astro}'],
      exclude: ['src/**/*.test.ts', 'src/test/**'],
    },
  },
  resolve: {
    alias: {
      'cloudflare:workers': cloudflareWorkersStubPath,
      // Tests mock resvg and satori, so neither module is compiled.
      'satori/yoga.wasm?module': fileURLToPath(new URL('./src/test/wasm.stub.ts', import.meta.url)),
      '@resvg/resvg-wasm/index_bg.wasm?module': fileURLToPath(
        new URL('./src/test/wasm.stub.ts', import.meta.url)
      ),
    },
  },
});
