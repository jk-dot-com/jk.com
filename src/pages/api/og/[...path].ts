import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';
import { generateOgImage } from '../../../lib/og';
import { generateFallbackOgPng } from '../../../lib/og-fallback';
import { OG_PAGES } from '../../../lib/og-defaults';

const STATIC_OG_FALLBACK_PATH = '/og-fallback.png';
const OG_IMAGE_CACHE_CONTROL =
  'public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800';
const OG_GENERATED_FALLBACK_CACHE_CONTROL =
  'public, max-age=60, s-maxage=300, stale-while-revalidate=600';

export const GET: APIRoute = async ({ params, request }) => {
  try {
    const url = new URL(request.url);
    // Unknown paths get the home card, so no request text is ever drawn.
    const requested = `/${params.path ?? ''}`.replace(/(.)\/$/, '$1');
    const pagePath = OG_PAGES.has(requested) ? requested : '/';
    const { title, description } = OG_PAGES.get(pagePath)!;
    const fetchAsset =
      typeof env?.ASSETS?.fetch === 'function'
        ? (assetUrl: string) => env.ASSETS.fetch(new Request(assetUrl))
        : undefined;

    const png = await generateOgImage({
      title,
      description,
      path: pagePath,
      assetOrigin: url.origin,
      fetchAsset,
    });
    return new Response(png as BodyInit, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': OG_IMAGE_CACHE_CONTROL,
      },
    });
  } catch (err) {
    console.error('[og] generateOgImage failed:', err);

    try {
      if (typeof env?.ASSETS?.fetch === 'function') {
        const fallbackUrl = new URL(STATIC_OG_FALLBACK_PATH, request.url).toString();
        const staticFallbackResponse = await env.ASSETS.fetch(new Request(fallbackUrl));

        if (staticFallbackResponse.ok) {
          return new Response(staticFallbackResponse.body, {
            status: 200,
            headers: {
              'Content-Type': 'image/png',
              'Cache-Control': OG_IMAGE_CACHE_CONTROL,
            },
          });
        }
      }
    } catch (fallbackErr) {
      console.error('[og] static fallback failed:', fallbackErr);
    }

    return new Response(await generateFallbackOgPng(), {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': OG_GENERATED_FALLBACK_CACHE_CONTROL,
      },
    });
  }
};
