import { expect, test, type Page } from '@playwright/test';

async function openLife(page: Page, part: string) {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.getByRole('navigation', { name: 'Partes do site' }).getByText('Sobre').click();
  await page.getByLabel('Fora dele').check();
  await page.locator(`[data-fora="${part}"]`).evaluate((element) => {
    const top = element.getBoundingClientRect().top + window.scrollY - 70;
    window.scrollTo({ top, behavior: 'instant' });
  });
}

test('violão: tocar faz o vídeo andar, e ele para sozinho', async ({ page }) => {
  await openLife(page, 'violao');
  const video = page.locator('video');
  await page.getByRole('button', { name: 'Tocar' }).click();
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.2);
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.paused), { timeout: 12_000 })
    .toBe(true);
});

test('fotos: uma arremessada anda sozinha, para e não sai da mesa', async ({ page, isMobile }) => {
  test.skip(isMobile, 'arrasto com mouse');
  await openLife(page, 'fotos');
  const photo = page.locator('figure', { hasText: 'Dia de sol' });
  await page.waitForTimeout(2500);
  // O gesto roda dentro da página, para a velocidade não depender da carga da máquina.
  const flight = await photo.evaluate(async (card) => {
    const box = card.getBoundingClientRect();
    let x = box.x + box.width / 2;
    const clientY = box.y + box.height / 2;
    card.setPointerCapture = () => undefined;
    const send = (type: string) =>
      card.dispatchEvent(
        new PointerEvent(type, { bubbles: true, button: 0, clientX: x, clientY, pointerId: 1 }),
      );
    const frame = () => new Promise(requestAnimationFrame);
    send('pointerdown');
    for (let i = 0; i < 4; i++) {
      await frame();
      x -= 25;
      send('pointermove');
    }
    const dropped = card.getBoundingClientRect().x;
    send('lostpointercapture');
    let furthest = 0;
    for (let i = 0; i < 20; i++) {
      await frame();
      furthest = Math.max(furthest, Math.abs(card.getBoundingClientRect().x - dropped));
    }
    return furthest;
  });
  expect(flight).toBeGreaterThan(40);
  await page.waitForTimeout(3500);
  const rest = (await photo.boundingBox())!;
  await page.waitForTimeout(300);
  expect((await photo.boundingBox())!.x).toBe(rest.x);
  const table = (await page.locator('[data-fora="fotos"]').boundingBox())!;
  expect(rest.x).toBeGreaterThanOrEqual(table.x);
});

test('largada: antes da hora queima; depois que apaga, mostra o tempo', async ({ page }) => {
  await openLife(page, 'largada');
  const lights = page.locator('[data-fora="largada"] button');
  const status = page.locator('[data-fora="largada"]').getByRole('status');
  // O teclado joga igual ao ponteiro.
  await lights.focus();
  await page.keyboard.press('Enter');
  await expect(lights).toHaveAttribute('data-fase', 'acendendo');
  await page.keyboard.press('Enter');
  await expect(status).toContainText('Queimou');
  await lights.click();
  await expect(lights).toHaveAttribute('data-fase', 'valendo', { timeout: 10_000 });
  await lights.click();
  await expect(lights).toHaveText(/\d+ ms/);
});

test('trabalho: abrir um assunto fecha o outro', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByText('Automação', { exact: true }).click();
  await expect(page.getByText('Tiro tarefas repetidas')).toBeVisible();
  await expect(page.getByText('Crio ferramentas sob medida')).toBeHidden();
});
