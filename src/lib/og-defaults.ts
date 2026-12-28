export const DEFAULT_OG_TITLE =
  'JK.com | Unbounded Imagination — Jayson Knight';

export const DEFAULT_OG_DESCRIPTION =
  'Jayson Knight — AI Architect & Engineer specializing in agentic systems, multi-agent orchestration, MCP servers, and ADEs. Building on Anthropic Claude, Microsoft Azure, and the Cloudflare edge. Creator of Bloqr, an AI-native publishing platform. 20+ years of enterprise software. Based in Charlotte, NC and Indianapolis, IN.';

/** The pages that have their own social card. /api/og draws only these, never text from the request. */
export const OG_PAGES = new Map([
  ['/', { title: DEFAULT_OG_TITLE, description: DEFAULT_OG_DESCRIPTION }],
  [
    '/blog',
    {
      title: 'Blog | JK.com — Jayson Knight',
      description: 'Thoughts on Azure, Cloudflare, .NET, compiler theory, and the craft of building software.',
    },
  ],
  ['/privacy', { title: 'Privacy Policy | JK.com', description: DEFAULT_OG_DESCRIPTION }],
]);
