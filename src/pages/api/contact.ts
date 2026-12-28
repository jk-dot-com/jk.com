// Contact form API endpoint — powered by Hono + Zod 4
// Runs on Cloudflare Workers (workerd runtime)
import { env } from 'cloudflare:workers';
import { Hono } from 'hono';
import type { APIRoute } from 'astro';
import { contactSchema } from '../../lib/schemas';

// Hono sees the full URL path, so it must be mounted where Astro serves this file.
const app = new Hono<{ Bindings: CloudflareBindings }>({ strict: false }).basePath('/api/contact');

// Email Sending domain, and the address Email Routing forwards to the owner.
const FROM = { email: 'contact@mail.jaysonknight.com', name: 'JK.com contact form' };
const TO = 'blog@jaysonknight.com';

app.post('/', async (c) => {
  const ip = c.req.header('cf-connecting-ip') ?? 'unknown';
  if (!(await c.env.CONTACT_LIMIT.limit({ key: ip })).success) {
    return c.json({ success: false, error: 'Too many messages. Please try again in a minute.' }, 429);
  }

  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json({ success: false, error: 'Invalid JSON body' }, 400);
  }

  // Validate with Zod 4
  const result = contactSchema.safeParse(body);
  if (!result.success) {
    const details = result.error.flatten().fieldErrors;
    return c.json(
      {
        success: false,
        error: 'Validation failed',
        details: Object.values(details).flat().filter(Boolean),
      },
      422
    );
  }

  const { name, email, company, message } = result.data;

  // Log to Cloudflare Analytics Engine
  try {
    const analytics = c.env.ANALYTICS;
    if (analytics) {
      analytics.writeDataPoint({
        blobs: [email, company ?? 'n/a', 'contact_form'],
        doubles: [1],
        indexes: ['contact_submission'],
      });
    }
  } catch {
    // Analytics failure is non-fatal
  }

  try {
    await c.env.EMAIL.send({
      from: FROM,
      to: TO,
      replyTo: email,
      // No line breaks in a header value
      subject: `Contact from ${name}`.replace(/\s+/g, ' '),
      text: `Name: ${name}\nEmail: ${email}\nCompany: ${company || 'n/a'}\n\n${message}`,
    });
  } catch (error) {
    console.error('[contact] Email send failed:', (error as { code?: string }).code, (error as Error).message);
    return c.json(
      { success: false, error: 'Your message could not be sent. Please try again later.' },
      502
    );
  }

  return c.json({ success: true, message: 'Message received — I\'ll be in touch soon.' });
});

// Catch all other methods
app.all('/', (c) => c.json({ success: false, error: 'Method not allowed' }, 405));

// Astro APIRoute — delegate to Hono
export const POST: APIRoute = async ({ request }) => {
  return app.fetch(request, env);
};

export const ALL: APIRoute = async ({ request }) => {
  return app.fetch(request, env);
};
