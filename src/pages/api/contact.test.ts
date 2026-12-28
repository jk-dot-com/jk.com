import { env } from 'cloudflare:workers';
import { describe, expect, it, vi } from 'vitest';
import { ALL, POST } from './contact';

const getContext = (request: Request, bindings?: Partial<CloudflareBindings>) => {
  Object.assign(
    env,
    {
      ANALYTICS: undefined,
      EMAIL: { send: vi.fn().mockResolvedValue({ messageId: 'id' }) },
      CONTACT_LIMIT: { limit: vi.fn().mockResolvedValue({ success: true }) },
    },
    bindings
  );
  return { request } as Parameters<typeof POST>[0];
};

describe('POST /api/contact', () => {
  it('returns 400 for invalid JSON body', async () => {
    const response = await POST(
      getContext(new Request('https://example.com/api/contact', { method: 'POST', body: '{invalid' }))
    );
    const payload = await response.json();

    expect(response.status).toBe(400);
    expect(payload).toEqual({ success: false, error: 'Invalid JSON body' });
  });

  it('returns 422 for validation errors', async () => {
    const response = await POST(
      getContext(
        new Request('https://example.com/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'A', email: 'invalid', message: 'short' }),
        })
      )
    );
    const payload = await response.json();

    expect(response.status).toBe(422);
    expect(payload.success).toBe(false);
    expect(payload.error).toBe('Validation failed');
    expect(payload.details).toEqual(expect.arrayContaining([expect.any(String)]));
  });

  it('returns 200 and logs analytics on valid payloads', async () => {
    const writeDataPoint = vi.fn();
    const send = vi.fn().mockResolvedValue({ messageId: 'id' });

    const response = await POST(
      getContext(
        new Request('https://example.com/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Jayson Knight',
            email: 'jayson@example.com',
            company: 'JK',
            message: 'I would like to discuss a consulting engagement.',
          }),
        }),
        {
          ANALYTICS: { writeDataPoint } as CloudflareBindings['ANALYTICS'],
          EMAIL: { send } as unknown as CloudflareBindings['EMAIL'],
        }
      )
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toEqual({
      success: true,
      message: "Message received — I'll be in touch soon.",
    });
    expect(writeDataPoint).toHaveBeenCalledWith({
      blobs: ['jayson@example.com', 'JK', 'contact_form'],
      doubles: [1],
      indexes: ['contact_submission'],
    });
    expect(send).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'blog@jaysonknight.com',
        replyTo: 'jayson@example.com',
        subject: 'Contact from Jayson Knight',
        text: expect.stringContaining('I would like to discuss a consulting engagement.'),
      })
    );
  });

  const valid = () =>
    new Request('https://example.com/api/contact', {
      method: 'POST',
      body: JSON.stringify({ name: 'Test', email: 'a@example.com', message: 'Long enough message.' }),
    });

  it('returns 502 when the email cannot be sent', async () => {
    const send = vi.fn().mockRejectedValue(new Error('down'));
    const response = await POST(
      getContext(valid(), { EMAIL: { send } as unknown as CloudflareBindings['EMAIL'] })
    );
    expect(response.status).toBe(502);
    expect((await response.json()).success).toBe(false);
  });

  it('returns 429 when rate limited', async () => {
    const limit = vi.fn().mockResolvedValue({ success: false });
    const response = await POST(getContext(valid(), { CONTACT_LIMIT: { limit } }));
    expect(response.status).toBe(429);
  });
});

describe('ALL /api/contact', () => {
  it('returns 405 for unsupported methods', async () => {
    const response = await ALL(getContext(new Request('https://example.com/api/contact', { method: 'GET' })));
    const payload = await response.json();

    expect(response.status).toBe(405);
    expect(payload).toEqual({ success: false, error: 'Method not allowed' });
  });
});
