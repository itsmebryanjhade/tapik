import { expect, test } from 'vitest';
import { POST } from '@/app/api/cron/escalate/route';

const req = (auth?: string) => new Request('http://x/api/cron/escalate', { method: 'POST', headers: auth ? { authorization: auth } : {} });

test('rejects missing or wrong secret, and any request when CRON_SECRET is unset', async () => {
  process.env.CRON_SECRET = 's3cret';
  expect((await POST(req())).status).toBe(401);
  expect((await POST(req('Bearer nope'))).status).toBe(401);
  delete process.env.CRON_SECRET;
  expect((await POST(req('Bearer undefined'))).status).toBe(401);
  expect((await POST(req('Bearer '))).status).toBe(401);
});
