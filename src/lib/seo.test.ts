import { describe, expect, it } from 'vitest';
import { DEFAULT_OG_DESCRIPTION, DEFAULT_OG_TITLE } from './og-defaults';
import { buildSeoMetadata } from './seo';

describe('buildSeoMetadata', () => {
  const site = new URL('https://jaysonknight.com');

  it('builds route-aware OG image URLs using page metadata', () => {
    const seo = buildSeoMetadata({
      site,
      pathname: '/blog',
      title: 'Blog | JK.com — Jayson Knight',
      description: 'Thoughts on Azure and Cloudflare.',
    });

    expect(seo.canonicalUrl).toBe('https://jaysonknight.com/blog');
    expect(seo.ogImageUrl).toBe(
      'https://jaysonknight.com/api/og/blog?v=4'
    );
    expect(seo.ogImageAlt).toBe('Blog | JK.com — Jayson Knight — social preview image');
    expect(seo.author).toBe('Jayson Knight');
  });

  it('uses defaults when title and description are not provided', () => {
    const seo = buildSeoMetadata({
      site,
      pathname: '/privacy',
    });

    expect(seo.title).toBe(DEFAULT_OG_TITLE);
    expect(seo.description).toBe(DEFAULT_OG_DESCRIPTION);
    expect(seo.ogImageUrl).toBe(
      'https://jaysonknight.com/api/og/privacy?v=4'
    );
    expect(seo.ogImageAlt).toBe(`${DEFAULT_OG_TITLE} — social preview image`);
    expect(seo.author).toBe('Jayson Knight');
  });

  it('uses explicit OG image when provided', () => {
    const seo = buildSeoMetadata({
      site,
      pathname: '/',
      ogImage: '/custom-og.png',
    });

    expect(seo.ogImageUrl).toBe('https://jaysonknight.com/custom-og.png');
  });

  it('builds root OG image URLs without a route segment for the home page', () => {
    const seo = buildSeoMetadata({
      site,
      pathname: '/',
      title: 'JK.com — Jayson Knight',
      description: 'Home page overview.',
    });

    expect(seo.canonicalUrl).toBe('https://jaysonknight.com/');
    expect(seo.ogImageUrl).toBe(
      'https://jaysonknight.com/api/og?v=4'
    );
  });

  it('builds nested route OG image URLs using the full pathname', () => {
    const seo = buildSeoMetadata({
      site,
      pathname: '/blog/new-post',
      title: 'New Post | JK.com — Jayson Knight',
      description: 'Deep dive into nested route metadata.',
    });

    expect(seo.canonicalUrl).toBe('https://jaysonknight.com/blog/new-post');
    expect(seo.ogImageUrl).toBe(
      'https://jaysonknight.com/api/og/blog/new-post?v=4'
    );
  });
});
