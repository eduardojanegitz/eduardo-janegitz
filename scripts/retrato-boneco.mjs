// Fotografa a cena de /cursor para as imagens de reserva. Com o site em pé:
// node scripts/retrato-boneco.mjs http://localhost:3000
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
const sizes = { 'boneco.webp': [1920, 1080], 'boneco-celular.webp': [780, 1688] };
for (const [name, [width, height]] of Object.entries(sizes)) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${process.argv[2] ?? 'http://localhost:3000'}/`);
  await page.waitForSelector('section[data-pronto=true]');
  // Espera o aceno terminar e o olhar chegar ao cursor.
  await page.waitForTimeout(5000);
  await page.addStyleTag({
    content: `*{background:transparent!important;clip-path:none!important}body :not(:has(canvas)):not(canvas){visibility:hidden!important}`,
  });
  const png = await page.screenshot({ omitBackground: true });
  const { size } = await sharp(png).webp({ quality: 82 }).toFile(`public/media/${name}`);
  console.log(name, Math.round(size / 1024), 'KB');
  await page.close();
}
await browser.close();
