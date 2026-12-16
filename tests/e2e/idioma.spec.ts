import { expect, test } from '@playwright/test';

test('o botão troca de idioma e mantém a parte em que a pessoa está', async ({ page }) => {
  await page.goto('/#projetos');
  const menu = page.getByRole('navigation', { name: 'Partes do site' });
  await expect(menu.getByRole('link', { name: 'Projetos' })).toHaveAttribute(
    'aria-current',
    'true',
    { timeout: 20_000 },
  );
  await menu.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL('/en#projetos');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { name: 'DeResenha' })).toBeInViewport();
  const sections = page.getByRole('navigation', { name: 'Site sections' });
  await sections.getByRole('link', { name: 'Português' }).click();
  await expect(page).toHaveURL('/#projetos');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
});

test('um link direto para uma parte continua nela depois que a cena entra', async ({ page }) => {
  for (const part of ['projetos', 'contato']) {
    await page.goto(`/?parte=${part}#${part}`);
    await expect(page.locator('[data-pronto="true"]').first()).toBeAttached({ timeout: 20_000 });
    const top = await page
      .locator(`#${part}`)
      .evaluate((element) => element.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(120);
  }
});

test('a abertura também oferece o outro idioma', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('region', { name: 'Abertura' })
    .getByRole('link', { name: 'English' })
    .click();
  await expect(page).toHaveURL('/en');
  await expect(page.getByRole('button', { name: 'Place a piece' })).toBeVisible({
    timeout: 20_000,
  });
});

test('em inglês, o estudo abre e volta sem sair do idioma', async ({ page }) => {
  await page.goto('/en#projetos');
  await page.getByRole('link', { name: 'See the case study' }).click();
  await expect(page).toHaveURL('/en/projects/deresenha');
  await expect(page.locator('body > [class*=turma]')).toBeHidden();
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL('/en#projetos');
});

for (const url of ['/en', '/en/projects/deresenha']) {
  test(`${url} não tem sobra de português`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    const leftovers = await page.evaluate(() => {
      const texts = [document.title];
      for (const e of document.querySelectorAll('body *:not(script, style)')) {
        if (e.closest('[lang="pt-BR"]')) continue;
        for (const name of ['alt', 'aria-label']) texts.push(e.getAttribute(name) ?? '');
        for (const n of e.childNodes) if (n.nodeType === 3) texts.push(n.textContent ?? '');
      }
      return texts.filter((t) =>
        /[ãõçáéíóúâêô]|\b(de|do|da|para|com|uma|você|meu|os|Sobre|Projetos|Contato)\b/.test(t),
      );
    });
    expect(leftovers).toEqual([]);
  });
}
