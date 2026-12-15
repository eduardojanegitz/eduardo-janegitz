import { defineConfig } from '@playwright/test';

const desktop = { viewport: { width: 1440, height: 900 } };
const celular = { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true };

// Porta própria: um site aberto em 3100 pode estar servindo um build antigo.
// Usa o Edge já instalado, sem baixar navegadores. Exige `npm run build` antes.
export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'node_modules/.cache/playwright',
  workers: 2,
  use: {
    baseURL: 'http://localhost:3200',
    channel: 'msedge',
    launchOptions: { args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] },
  },
  webServer: {
    command: 'npm run start -- -p 3200',
    url: 'http://localhost:3200',
    reuseExistingServer: false,
  },
  projects: [
    { name: 'desktop', use: desktop },
    { name: 'celular', use: celular },
  ],
});
