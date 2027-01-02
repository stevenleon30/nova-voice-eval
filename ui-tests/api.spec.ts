import { test, expect } from '@playwright/test';

// API tests: no browser page, just requests to the server.
// None of these send real audio, so they don't need working API keys.

test('GET / returns the Nova page', async ({ request }) => {
  const res = await request.get('/');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('text/html');
  expect(await res.text()).toContain('Talk to Nova');
});

test('an unknown path returns 404', async ({ request }) => {
  const res = await request.get('/not-a-real-page');
  expect(res.status()).toBe(404);
});

test('GET on /api/turn returns 404, because it only accepts POST', async ({ request }) => {
  const res = await request.get('/api/turn');
  expect(res.status()).toBe(404);
});

test('a bad clip fails safely and leaks nothing', async ({ request }) => {
  const res = await request.post('/api/turn', {
    headers: { 'x-file-name': 'broken.webm' },
    data: Buffer.from('this is not audio'),
  });
  expect(res.status()).toBe(500);
  // The caller sees a plain error, not a key name or a stack trace.
  expect(await res.json()).toEqual({ error: 'Turn failed' });
});
