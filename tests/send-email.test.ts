import { afterEach, expect, test } from 'bun:test';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const originalFetch = globalThis.fetch;
const originalKey = process.env.RESEND_API_KEY;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalKey === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = originalKey;
});

test('replying to a form notification uses the email entered in the form', async () => {
  process.env.RESEND_API_KEY = 're_test_not_a_real_key';
  let sentEmail: Record<string, unknown> | undefined;
  globalThis.fetch = (async (_input, init) => {
    sentEmail = JSON.parse(String(init?.body));
    return new Response(JSON.stringify({ id: 'test-email' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as typeof fetch;

  const { default: handler } = await import('../api/send-email');
  let status: number | undefined;
  const response = {
    setHeader() {},
    status(code: number) { status = code; return this; },
    json() { return this; },
  } as unknown as VercelResponse;
  await handler({
    method: 'POST',
    body: {
      name: 'Test Guest', email: 'guest@example.com',
      phone: '+46700000000', message: 'Test inquiry',
    },
  } as VercelRequest, response);

  expect(status).toBe(200);
  expect(sentEmail?.reply_to).toBe('guest@example.com');
  expect(sentEmail?.to).toEqual(['info@norrskensstigen.se']);
});