// Refaz as imagens dos projetos a partir das páginas públicas de Eduardo:
// node scripts/telas-projetos.mjs
// AeroDev e iPhone são animados e vêm dos prints dele, em referencias/telas/.
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const OUT = 'public/media/projetos';
await mkdir(OUT, { recursive: true });
const save = (input, name, width) =>
  sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: 88, smartSubsample: true })
    .toFile(`${OUT}/${name}.webp`);

const browser = await chromium.launch({ channel: 'msedge' });
async function shoot(name, url, clip, { date, width = 1300 } = {}) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    colorScheme: 'dark',
  });
  // Fora de dezembro o DeResenha volta ao visual de sempre.
  if (date) await page.clock.setFixedTime(new Date(date));
  await page.goto(url);
  await page.waitForTimeout(4000);
  const image = await page.screenshot({ clip: await clip(page) });
  const { data } = await sharp(image)
    .extract({ left: 2, top: 2, width: 1, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const info = await save(image, name, width);
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`, [
    ...data,
  ]);
  await page.close();
}
const area = (x, y, width, height) => () => ({ x, y, width, height });

await shoot('deresenha', 'https://www.deresenha.app', area(160, 458, 1120, 440), {
  date: '2027-03-10T12:00:00-03:00',
  width: 1700,
});
await shoot('meluno', 'https://www.meluno.com.br', area(745, 58, 520, 512));
await shoot('duossie', 'https://duossie.vercel.app/entrar', async (page) => {
  const box = await page.locator('main').boundingBox();
  const field = await page.locator('input').first().boundingBox();
  return {
    x: field.x - 16,
    y: field.y - 180,
    width: field.width + 32,
    height: Math.min(box.height, 350),
  };
});
await shoot('pediste', 'https://pedeai-lp.vercel.app', area(730, 150, 570, 530));

// As telas de celular do estudo do DeResenha.
const phone = await browser.newContext({
  viewport: { width: 390, height: 800 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
for (const [name, path] of [
  ['inicio', ''],
  ['jogos', 'jogos'],
  ['sala', 'sala'],
]) {
  const page = await phone.newPage();
  await page.clock.setFixedTime(new Date('2027-03-10T12:00:00-03:00'));
  await page.goto(`https://www.deresenha.app/${path}`);
  await page.waitForTimeout(3500);
  const info = await save(await page.screenshot(), `deresenha-${name}`, 600);
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
  await page.close();
}
await browser.close();

for (const name of ['aerodev', 'iphone']) {
  const info = await save(`referencias/telas/${name}.webp`, name, 1300);
  console.log(name, `${info.width}x${info.height}`, `${Math.round(info.size / 1024)} KB`);
}
