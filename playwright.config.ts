import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './ui-tests',
  forbidOnly: !!process.env.CI,
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
    channel: 'chromium',
    // Chrome plays a fake beep as the mic, so no hardware is needed
    launchOptions: { args: ['--use-fake-device-for-media-stream'] },
  },
  webServer: { command: 'npm start', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI },
});
