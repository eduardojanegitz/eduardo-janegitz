import { expect, test } from '@playwright/test';

test('vai da janela ao estudo do DeResenha e volta para os projetos', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto('/#projetos');
  const link = page.getByRole('link', { name: 'Ver o estudo' });
  await expect(link).toBeVisible({ timeout: 20_000 });
  await link.click();
  await expect(page).toHaveURL('/projetos/deresenha');
  await expect(page.locator('body > [class*=turma]')).toBeHidden();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.getByRole('link', { name: 'Voltar aos projetos' }).click();
  await expect(page).toHaveURL('/#projetos');
  await expect(page.getByRole('heading', { name: 'DeResenha' })).toBeInViewport({ ratio: 0.9 });
  expect(errors).toEqual([]);
});

test('a turma do DeResenha leva ao estudo e pousa nos celulares da capa', async ({ page }) => {
  await page.goto('/#projetos');
  const link = page.getByRole('link', { name: 'Ver o estudo' });
  await expect(link).toBeVisible({ timeout: 20_000 });
  const flying = page.locator('body > [class*=turma]');
  await expect(flying).toBeHidden();
  await link.click();
  await expect(flying).toBeVisible();
  await expect(page).toHaveURL('/projetos/deresenha');
  await expect(flying).toBeHidden();
  await expect(page.locator('html')).not.toHaveAttribute('data-voando');
  await expect(page.locator('[data-pouso]:visible')).toHaveCount(6);
});

test('com movimento reduzido, o estudo abre sem a passagem', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#projetos');
  await page.getByRole('link', { name: 'Ver o estudo' }).click();
  await expect(page).toHaveURL('/projetos/deresenha');
  await expect(page.locator('body > [class*=turma]')).toBeHidden();
  await expect(page.locator('[data-pouso]:visible')).toHaveCount(6);
});

for (const [url, common, odd] of [
  ['/projetos/deresenha', 'Praia', 'Piscina'],
  ['/en/projects/deresenha', 'Beach', 'Pool'],
] as const)
  test(`em ${url}, só um celular fica aberto por vez e nada sai da tela`, async ({ page }) => {
    await page.goto(url);
    const phones = page.locator('details');
    await phones.nth(0).locator('summary').click();
    await expect(phones.nth(0).getByText(common)).toBeVisible();
    await phones.nth(2).locator('summary').click();
    await expect(phones.nth(2).getByText(odd)).toBeVisible();
    await expect(phones.nth(0)).not.toHaveAttribute('open');
    for (const width of [340, 640, 801, 1024, 1440]) {
      await page.setViewportSize({ width, height: 760 });
      const overflow = await page.evaluate(() =>
        [...document.querySelectorAll('h1, h2, p, a')]
          .filter(
            (e) =>
              e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > innerWidth,
          )
          .filter((e) => getComputedStyle(e).display !== 'inline' && e.checkVisibility())
          .map((e) => e.textContent),
      );
      expect(overflow, `${width} px`).toEqual([]);
    }
  });

for (const old of ['/cursor', '/personagem', '/nova']) {
  test(`${old} leva para a página inicial`, async ({ page }) => {
    await page.goto(old);
    await expect(page).toHaveURL('/');
  });
}

test('o estudo conta a história e mostra os seis personagens, nos dois idiomas', async ({
  page,
}) => {
  for (const [url, story, gang] of [
    ['/projetos/deresenha', 'Começou com os amigos', 'Os seis personagens do DeResenha'],
    ['/en/projects/deresenha', 'It started with friends', /The six DeResenha characters/],
  ] as const) {
    await page.goto(url);
    await expect(page.getByRole('heading', { name: story })).toBeVisible();
    await expect(page.getByRole('list', { name: gang }).getByRole('listitem')).toHaveCount(6);
  }
});
