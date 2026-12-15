import { expect, test } from '@playwright/test';

for (const [url, lang, other] of [
  ['/', 'pt_BR', '/en'],
  ['/en', 'en_US', '/en'],
  ['/projetos/deresenha', 'pt_BR', '/en/projects/deresenha'],
  ['/en/projects/deresenha', 'en_US', '/en/projects/deresenha'],
] as const) {
  test(`${url} tem os dados de busca e de compartilhamento`, async ({ page, request }) => {
    await page.goto(url);
    const site = 'https://eduardojanegitz.com.br';
    const read = (selector: string, name: string) =>
      page.locator(selector).first().getAttribute(name);
    expect((await read('link[rel=canonical]', 'href'))!.replace(/\/$/, '')).toBe(
      (site + url).replace(/\/$/, ''),
    );
    expect(await read('link[hreflang=en]', 'href')).toBe(site + other);
    expect(await read('meta[property="og:locale"]', 'content')).toBe(lang);
    const image = new URL((await read('meta[property="og:image"]', 'content'))!);
    expect((await request.get(image.pathname)).headers()['content-type']).toBe('image/jpeg');
    // Enquanto a publicação não for autorizada, os buscadores ficam de fora.
    expect(await read('meta[name=robots]', 'content')).toContain('noindex');
  });
}

test('um endereço errado responde 404 e leva de volta nos dois idiomas', async ({ page }) => {
  const response = await page.goto('/nao-existe');
  expect(response!.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Go home' })).toBeVisible();
  for (const width of [340, 768, 1440]) {
    await page.setViewportSize({ width, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  }
  await page.getByRole('link', { name: 'Voltar ao início' }).click();
  await expect(page).toHaveURL('/');
});
