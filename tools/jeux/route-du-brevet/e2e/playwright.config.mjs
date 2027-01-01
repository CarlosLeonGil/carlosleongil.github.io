import { defineConfig, devices } from '@playwright/test';
const PORT = Number(process.env.PORT || 4180), ESSAIS = `http://localhost:${PORT}`, PUBLIE = `http://localhost:${PORT + 1}`;
// CHROME : chemin d'un Chromium déjà installé (facultatif, en local).
const chrome = process.env.CHROME ? { launchOptions: { executablePath: process.env.CHROME } } : {};
// Firefox prend parfois localhost, quitté sans clic, pour un site de pistage, et l'écrit dans la console (que chaque
// test surveille) : protection coupée pour les essais seulement.
const firefox = { launchOptions: { firefoxUserPrefs: { 'privacy.bounceTrackingProtection.mode': 0 } } };
const bureau = { viewport: { width: 1280, height: 800 } }, PUB = 'publie.spec.mjs';
export default defineConfig({
  testDir: '.', fullyParallel: true, forbidOnly: !!process.env.CI,
  retries: 0,                                       // un test instable doit se voir
  timeout: 60_000, expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: { baseURL: ESSAIS, locale: 'fr-FR', timezoneId: 'Europe/Paris', contextOptions: { reducedMotion: 'reduce' }, screenshot: 'only-on-failure' },
  webServer: { command: 'node servir.mjs', url: ESSAIS, env: { PORT: String(PORT) }, timeout: 120_000, gracefulShutdown: { signal: 'SIGTERM', timeout: 2000 } },
  projects: [
    { name: 'chromium', testIgnore: PUB, use: { ...devices['Desktop Chrome'], ...bureau, ...chrome } },
    { name: 'firefox', testIgnore: PUB, use: { ...devices['Desktop Firefox'], ...bureau, ...firefox } },
    { name: 'webkit', testIgnore: PUB, use: { ...devices['Desktop Safari'], ...bureau } },
    { name: 'android', testIgnore: PUB, use: { ...devices['Pixel 7'], ...chrome } },
    { name: 'iphone', testIgnore: PUB, use: { ...devices['iPhone 13'] } },
    { name: 'publie-chromium', testMatch: PUB, use: { ...devices['Desktop Chrome'], ...bureau, ...chrome, baseURL: PUBLIE } },
    { name: 'publie-iphone', testMatch: PUB, use: { ...devices['iPhone 13'], baseURL: PUBLIE } }
  ]
});
