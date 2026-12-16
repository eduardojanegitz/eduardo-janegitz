// Fotografa a cena para as imagens de reserva da abertura e do fim. Com o site em pé:
// node scripts/retrato-boneco.mjs http://localhost:3000 [abertura|fim]
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
const shots = [
  ['abertura', 'boneco.webp', 1920, 1080],
  ['abertura', 'boneco-celular.webp', 780, 1688],
  ['fim', 'fim.webp', 1920, 1080],
  ['fim', 'fim-celular.webp', 780, 1688],
].filter(([part]) => !process.argv[3] || part === process.argv[3]);
for (const [part, name, width, height] of shots) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${process.argv[2] ?? 'http://localhost:3000'}/`);
  await page.waitForSelector('section[data-pronto=true]');
  // Espera o aceno terminar e o olhar chegar ao cursor.
  await page.waitForTimeout(5000);
  if (part === 'fim') {
    // Passa pela janela antes, como quem visita, e espera a risada terminar.
    for (const top of [height, 1e6]) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), top);
      await page.waitForTimeout(6000);
    }
  }
  await page.addStyleTag({
    content: `*{background:transparent!important;clip-path:none!important}body :not(:has(canvas)):not(canvas){visibility:hidden!important}`,
  });
  const png = await page.screenshot({ omitBackground: true });
  const { size } = await sharp(png).webp({ quality: 82 }).toFile(`public/media/${name}`);
  console.log(name, Math.round(size / 1024), 'KB');
  await page.close();
}
await browser.close();
