import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const executablePath = process.env.AUDIT_BROWSER_PATH || (existsSync(edge) ? edge : undefined);

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,
  outputDir: '../AUDIT_REPORT/playwright-results',
  reporter: [['list'], ['html', { outputFolder: '../AUDIT_REPORT/playwright-html', open: 'never' }]],
  use: { ...devices['Desktop Chrome'], launchOptions: { executablePath }, actionTimeout: 10_000, navigationTimeout: 20_000,
    screenshot: 'off', trace: 'off' },
});
