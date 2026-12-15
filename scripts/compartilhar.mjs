// Faz a imagem que aparece ao compartilhar o link. Com o site em pé:
// node scripts/compartilhar.mjs http://localhost:3300
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 2,
});
await page.goto(process.argv[2] ?? 'http://localhost:3300');
await page.waitForSelector('section[data-pronto=true]');
await page.waitForTimeout(5000);
// Fica só o nome e o personagem: link e botões não funcionam numa imagem.
await page.addStyleTag({
  content: '[class*=topo] :is(a, p), [class*=jogo] { visibility: hidden !important }',
});
const { size } = await sharp(await page.screenshot())
  .resize(1200, 630)
  .jpeg({ quality: 86 })
  .toFile('public/media/compartilhar.jpg');
console.log('compartilhar.jpg', Math.round(size / 1024), 'KB');
await browser.close();
