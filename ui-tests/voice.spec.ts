import { test, expect } from '@playwright/test';
import { NovaPage } from './nova-page';

test.describe('mic allowed', () => {
  test.use({ permissions: ['microphone'] });

  test('records, sends the clip, and shows the reply', async ({ page }) => {
    const nova = new NovaPage(page);
    await nova.mockTurn(200, { heard: 'Are you open Saturday?', reply: 'We are closed on weekends.' });
    await nova.open();
    await nova.start().click();
    await expect(nova.status()).toHaveText('Listening...');
    await page.waitForTimeout(500); // record a little sound

    const sent = page.waitForRequest('**/api/turn');
    await nova.stop().click();
    expect((await sent).method()).toBe('POST');
    await expect(nova.heard()).toHaveText('Are you open Saturday?');
    await expect(nova.reply()).toHaveText('We are closed on weekends.');
    await expect(nova.start()).toBeEnabled();
  });

  test('recovers when the server fails', async ({ page }) => {
    const nova = new NovaPage(page);
    await nova.mockTurn(500, { error: 'Turn failed' });
    await nova.open();
    await nova.start().click();
    await nova.stop().click();
    await expect(nova.status()).toContainText('Something went wrong');
    await expect(nova.start()).toBeEnabled();
  });
});

test('tells the user when the mic is blocked', async ({ page }) => {
  const nova = new NovaPage(page);
  await nova.open();
  await nova.start().click();
  await expect(nova.status()).toContainText('Microphone is blocked');
  await expect(nova.start()).toBeEnabled();
});
