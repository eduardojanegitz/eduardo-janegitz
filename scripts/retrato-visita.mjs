// Fotografa o beijo para quem não vê a cena em movimento. Com o site em pé:
// node scripts/retrato-visita.mjs http://localhost:3000
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
});
await page.goto(`${process.argv[2] ?? 'http://localhost:3000'}/`);
await page.waitForSelector('[data-pronto=true]', { state: 'attached' });
await page.waitForTimeout(3000);
await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
await page.waitForTimeout(3500);
await page.addStyleTag({
  content: `*{background:transparent!important;clip-path:none!important}body :not(:has(canvas)):not(canvas){visibility:hidden!important}`,
});
await page.keyboard.type('amor', { delay: 300 });
await page.waitForTimeout(4950);
const png = await page.screenshot({
  omitBackground: true,
  clip: { x: 830, y: 372, width: 530, height: 528 },
});
const { size } = await sharp(png)
  .resize(920)
  .webp({ quality: 82 })
  .toFile('public/media/amor.webp');
console.log('amor.webp', Math.round(size / 1024), 'KB');
await browser.close();
