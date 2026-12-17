import { expect, test } from '@playwright/test';

test('cursor vivo: cena pronta, sem erro e sem rolagem lateral', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto('/');
  const stage = page.getByRole('region', { name: 'Abertura' });
  await expect(stage).toHaveAttribute('data-pronto', 'true', { timeout: 20_000 });
  await page.mouse.move(200, 300, { steps: 5 });
  await page.mouse.click(200, 500);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test('no celular, o boneco não cobre o botão da montagem', async ({ page }) => {
  for (const [width, height] of [
    [390, 844],
    [768, 1024],
    [1024, 1366],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const place = page.getByRole('button', { name: 'Encaixar peça' });
    await expect(place).toBeVisible({ timeout: 20_000 });
    const free = await page.evaluate(() => {
      const clip = getComputedStyle(document.querySelector('canvas')!.parentElement!).clipPath;
      return Number(/inset\(0px 0px ([\d.]+)px/.exec(clip)?.[1] ?? 0);
    });
    const box = (await place.boundingBox())!;
    expect(box.y, `${width}x${height}`).toBeGreaterThanOrEqual(height - free);
  }
});

test('cursor vivo: pelo teclado dá para montar a janela', async ({ page }) => {
  await page.goto('/');
  const place = page.getByRole('button', { name: 'Encaixar peça' });
  await expect(place).toBeVisible({ timeout: 20_000 });
  await place.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Interface no ar');
});

test('cursor vivo: uma peça arrastada até a janela fica nela', async ({ page, isMobile }) => {
  test.skip(isMobile, 'posições do computador');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const place = page.getByRole('button', { name: 'Encaixar peça' });
  await expect(place).toBeVisible({ timeout: 20_000 });
  await page.mouse.move(1260, 400);
  await page.mouse.down();
  await page.mouse.move(250, 560, { steps: 12 });
  await page.waitForTimeout(300);
  await page.mouse.up();
  // Com uma já encaixada, faltam só três.
  for (let i = 0; i < 3; i++) await place.click();
  await expect(page.getByRole('status')).toHaveText('Interface no ar');
});

test('a rolagem leva para dentro da janela, e o menu para cada parte', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  const menu = page.getByRole('navigation', { name: 'Partes do site' });
  await expect(menu).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await expect(menu).toBeVisible();
  for (const [link, title] of [
    ['Projetos', 'DeResenha'],
    ['Contato', 'Vamos conversar?'],
    ['Sobre', 'Da expedição ao código.'],
  ] as const) {
    await menu.getByRole('link', { name: link }).click();
    await expect(page.getByRole('heading', { name: title })).toBeInViewport({ ratio: 0.9 });
    await expect(menu.getByRole('link', { name: link })).toHaveAttribute('aria-current', 'true');
  }
  await page.getByLabel('Fora dele').check();
  await expect(page.getByRole('heading', { name: /Toco violão/ })).toBeVisible();
  // Nenhum título pode passar da largura da janela.
  const cut = await page.evaluate(() =>
    [...document.querySelectorAll('[data-parte] h2')]
      .filter((h) => h.scrollWidth > h.clientWidth + 1)
      .map((h) => h.textContent),
  );
  expect(cut).toEqual([]);
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`cada projeto pinta o site com a sua cor, movimento ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    // Ao meio-dia: à noite o azul é outro.
    await page.goto('/?hora=12');
    const site = page.locator('[data-janela]');
    const blue = 'rgb(63, 123, 255)';
    for (const [slug, color] of [
      ['deresenha', 'rgb(255, 111, 145)'],
      ['meluno', 'rgb(123, 227, 172)'],
      ['duossie', 'rgb(232, 176, 74)'],
      ['pediste', 'rgb(255, 90, 46)'],
      ['estudos', blue],
    ] as const) {
      await page
        .locator(`[data-projeto=${slug}]`)
        .evaluate((item) => item.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await expect(site).toHaveCSS('background-color', color);
    }
    await page.locator('#contato').evaluate((item) => item.scrollIntoView({ behavior: 'instant' }));
    await expect(site).toHaveCSS('background-color', blue);
  });
}

test('à noite o fundo escurece antes de a página aparecer, e de dia não', async ({ page }) => {
  for (const [hour, color] of [
    [22, 'rgb(26, 42, 108)'],
    [12, 'rgb(63, 123, 255)'],
  ] as const) {
    // Só o HTML: a hora não espera o resto do site.
    await page.goto(`/?hora=${hour}`, { waitUntil: 'commit' });
    await expect(page.locator('html')).toHaveCSS('background-color', color);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      hour === 22 ? '#1a2a6c' : '#3f7bff',
    );
  }
});

test('na trajetória, os degraus acendem em ordem com a rolagem', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.waitForTimeout(1500);
  const track = page.locator('[data-trilha]');
  const seen: string[] = [];
  for (let k = 0; k <= 1.2; k += 0.08) {
    await track.evaluate((element, k) => {
      const { top, height } = element.getBoundingClientRect();
      const path = window.scrollY + top - window.innerHeight * 0.4;
      window.scrollTo({ top: path + height * k, behavior: 'instant' });
    }, k);
    await page.waitForTimeout(260);
    const lit = track.locator('li[data-aceso] strong');
    const year = (await lit.count()) ? await lit.innerText() : '';
    if (year && year !== seen.at(-1)) seen.push(year);
  }
  const order = ['2019', '2020', '2021', '2022', '2023', 'Hoje'];
  expect(seen).toEqual(order.filter((year) => seen.includes(year)));
  for (const year of ['2019', '2022', '2023']) expect(seen).toContain(year);
  await expect(track).not.toHaveAttribute('data-fase');
});

test('o objeto do projeto avisa que pode ser clicado, e o clique não sai da página', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'no celular não há ponteiro para avisar');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.waitForTimeout(2000);
  await page.locator('[data-projeto=meluno]').evaluate((element) => {
    const top = element.getBoundingClientRect().top + window.scrollY - 60;
    window.scrollTo({ top, behavior: 'instant' });
  });
  const site = page.locator('[data-imersivo]');
  const { right, height } = await page.locator('[data-moldura]').evaluate((element) => ({
    right: element.getBoundingClientRect().right,
    height: window.innerHeight,
  }));
  const middle = (right + page.viewportSize()!.width) / 2;
  await expect(async () => {
    await page.mouse.move(middle + Math.random() * 4, height * 0.21);
    await expect(site).toHaveAttribute('data-brinca', '', { timeout: 200 });
  }).toPass({ timeout: 10_000 });
  await page.mouse.click(middle, height * 0.21);
  await page.mouse.move(right / 2, height / 2);
  await expect(site).not.toHaveAttribute('data-brinca');
  await expect(page).toHaveURL('/');
});

test('um impulso forte da roda passa por todos os degraus, e o mouse também os acende', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'no celular os degraus são uma lista');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.waitForTimeout(2000);
  const track = page.locator('[data-trilha]');
  await track.evaluate((element) => {
    const { top, height } = element.getBoundingClientRect();
    const card = element.firstElementChild as HTMLElement;
    // Cinco giros de 100 px: `GAP`, em fases.ts.
    if (height - card.offsetHeight !== 500) throw new Error('a espera não tem cinco giros');
    window.scrollTo({ top: window.scrollY + top - 68, behavior: 'instant' });
    const seen: string[] = [];
    new MutationObserver(() => {
      const year = element.querySelector('li[data-aceso] strong')?.textContent;
      if (year && year !== seen.at(-1)) seen.push(year);
      document.documentElement.dataset.visto = seen.join(' ');
    }).observe(element, { subtree: true, attributes: true, attributeFilter: ['data-aceso'] });
  });
  const lit = track.locator('li[data-aceso] strong');
  await expect(lit).toHaveText('2019');
  const fourth = (await track.locator('li').nth(3).boundingBox())!;
  await page.mouse.move(fourth.x + 30, fourth.y + 30);
  await expect(lit).toHaveText('2022');
  await page.mouse.move(fourth.x, 5);
  await expect(lit).toHaveText('2019');
  for (let i = 0; i < 40; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(40);
  }
  await expect(page.locator('html')).toHaveAttribute('data-visto', /2019 2020 2021 2022 2023 Hoje/);
});

test('os degraus sobem por igual, até em tela baixa', async ({ page, isMobile }) => {
  test.skip(isMobile, 'no celular os degraus são uma lista');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [
    [1366, 650],
    [1536, 730],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const tops = await page
      .locator('[data-trilha] li')
      .evaluateAll((items) => items.map((item) => (item as HTMLElement).offsetTop));
    const rises = tops.slice(1).map((top, i) => tops[i]! - top);
    expect(Math.min(...rises)).toBeGreaterThan(15);
    expect(Math.max(...rises) - Math.min(...rises)).toBeLessThanOrEqual(2);
  }
});

test('em modo calmo, a escada não espera na tela', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const track = page.locator('[data-trilha]');
  await track.scrollIntoViewIfNeeded();
  const spare = await track.evaluate(
    (element) => element.clientHeight - element.firstElementChild!.clientHeight,
  );
  expect(spare).toBeLessThan(2);
  await expect(track).not.toHaveAttribute('data-fase');
});

test('no fim, a janela volta às mãos dele, e o botão leva ao começo', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const end = page.getByRole('region', { name: 'Fim' });
  await expect(end).toHaveAttribute('data-assinado', 'true');
  await expect(page.locator('[data-janela]')).toHaveCSS('opacity', '0');
  for (const name of ['LinkedIn', 'GitHub', 'E-mail'])
    await expect(end.getByRole('link', { name })).toBeInViewport({ ratio: 1 });
  await end.getByRole('button', { name: 'Voltar ao começo' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBe(0);
});

test('pelo teclado, chegar aos links do fim leva até ele', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  const end = page.getByRole('region', { name: 'Fim' });
  await end.getByRole('link', { name: 'LinkedIn' }).focus();
  await expect(end).toHaveAttribute('data-assinado', 'true', { timeout: 10_000 });
});

test('em modo calmo, o fim é uma imagem com os mesmos botões', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  const end = page.getByRole('region', { name: 'The end' });
  await end.scrollIntoViewIfNeeded();
  const picture = end.getByAltText(/holding the finished window/);
  await expect(picture).toBeVisible();
  await expect
    .poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBeGreaterThan(0);
  await expect(end.getByRole('button', { name: 'Back to the start' })).toBeVisible();
});

test('ao chegar na janela, as palavras saltam e o link já funciona no meio da animação', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  const start = page.locator('[data-parte=inicio]');
  const contact = start.getByRole('link', { name: 'Contato', exact: true });
  const running = () =>
    start.evaluate(
      (e) => e.getAnimations({ subtree: true }).filter((a) => a.playState !== 'finished').length,
    );
  await expect.poll(running).toBeGreaterThan(0);
  await expect.poll(running, { timeout: 6000 }).toBe(0);
  for (const letter of await contact.locator('span > span').all())
    await expect(letter).toHaveCSS('opacity', '1');
  // De volta à abertura e à janela: o clique não espera as palavras.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, window.innerHeight));
  await expect.poll(running).toBeGreaterThan(0);
  await contact.click({ force: true });
  await expect(page.getByRole('heading', { name: 'Vamos conversar?' })).toBeInViewport();
});

test('com a janela pronta, o botão leva para dentro dela', async ({ page }) => {
  await page.goto('/');
  const place = page.getByRole('button', { name: 'Encaixar peça' });
  await expect(place).toBeVisible({ timeout: 20_000 });
  for (let i = 0; i < 4; i++) await place.click();
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('navigation', { name: 'Partes do site' })).toBeVisible();
});

test('cursor vivo sem JavaScript: nome, imagem e frases continuam legíveis', async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL: 'http://localhost:3200',
  });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByAltText(/Personagem 3D de Eduardo ao lado/)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Sobre' })).toContainText('Da expedição ao código');
  await expect(page.getByRole('link', { name: 'Jogar agora' })).toBeVisible();
  await context.close();
});

test('cursor vivo em modo calmo: o nome e a imagem aparecem e a cena não é baixada', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const scene: string[] = [];
  page.on('request', (request) => request.url().includes('boneco.bin') && scene.push('bin'));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Eduardo Janegitz');
  await expect(page.getByAltText(/Personagem 3D de Eduardo ao lado/)).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(scene).toEqual([]);
});

for (const home of ['/', '/en'])
  test(`nada dentro da janela é cortado em ${home}, em qualquer largura de tela`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [width, height] of [
      [340, 640],
      [560, 620],
      [640, 660],
      [667, 375],
      [768, 820],
      [844, 390],
      [900, 700],
      [1024, 768],
      [1920, 1000],
    ] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(home);
      for (const side of ['trabalho', 'fora']) {
        await page.locator(`input[value=${side}]`).check();
        const cut = await page.evaluate(() => {
          const edge = document.querySelector('#projetos')!.getBoundingClientRect().right + 1;
          return [...document.querySelectorAll('#sobre *, #projetos *, #contato *')]
            .filter(
              (e) => e.getBoundingClientRect().right > edge || e.scrollWidth > e.clientWidth + 1,
            )
            .filter((e) => e.matches('h2, h3, p, a, label, dt, dd, strong, button, video, figure'))
            .filter((e) => getComputedStyle(e).display !== 'inline')
            .map((e) => e.textContent || e.tagName);
        });
        expect(cut, `${side} em ${width}x${height}`).toEqual([]);
      }
      const covered = await page.evaluate(() =>
        [...document.querySelectorAll('article[data-projeto]')]
          .filter((article) => {
            const title = article.querySelector('h2')!.getBoundingClientRect();
            return title.bottom > article.querySelector('p')!.getBoundingClientRect().top;
          })
          .map((article) => article.getAttribute('data-projeto')),
      );
      expect(covered, `título coberto em ${width}x${height}`).toEqual([]);
    }
  });

test('o menu não cobre as bolinhas da janela nos celulares mais estreitos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const home of ['/', '/en'])
    for (const width of [320, 345, 360, 375]) {
      await page.setViewportSize({ width, height: 640 });
      await page.goto(home);
      const gap = await page.locator('[data-moldura]').evaluate((frame) => {
        const dots = getComputedStyle(frame, '::before');
        if (dots.display === 'none') return Infinity;
        // As três bolinhas: a primeira, e as outras duas na sombra dela.
        const end =
          frame.getBoundingClientRect().left + frame.clientLeft + parseFloat(dots.left) + 52;
        return frame.querySelector('nav a span')!.getBoundingClientRect().left - end;
      });
      expect(gap, `${home} em ${width}`).toBeGreaterThan(4);
    }
});

test('a palavra secreta chama a visita, que vai embora sozinha', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  const files: string[] = [];
  page.on('request', (request) => request.url().includes('visita') && files.push(request.url()));
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Abertura' })).toHaveAttribute(
    'data-pronto',
    'true',
    { timeout: 20_000 },
  );
  expect(files).toEqual([]);
  await page.keyboard.type('amor', { delay: 80 });
  const notice = page.getByText('Uma visita abraça Eduardo');
  await expect(notice).toBeAttached({ timeout: 15_000 });
  expect(files.length).toBeGreaterThanOrEqual(3);
  await expect(notice).not.toBeAttached({ timeout: 15_000 });
  expect(errors).toEqual([]);
});

test('a palavra secreta em modo calmo mostra uma imagem parada', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');
  await page.waitForLoadState('networkidle');
  await page.keyboard.type('AMOR');
  const picture = page.locator('img[src="/media/amor.webp"]');
  await expect(picture).toBeVisible();
  await expect(page.getByText('A visitor hugs Eduardo')).toBeAttached();
  await expect(picture).toHaveCount(0, { timeout: 10_000 });
});

test('no celular, cinco segundos com o dedo no boneco chamam a visita', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'O gesto é do toque.');
  test.setTimeout(60_000);
  const touch = await page.context().newCDPSession(page);
  const hold = async (x: number, y: number, ms: number) => {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await page.waitForTimeout(ms);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Abertura' })).toHaveAttribute(
    'data-pronto',
    'true',
    { timeout: 20_000 },
  );
  await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
  await page.waitForTimeout(2500);
  const notice = page.getByText('Uma visita abraça Eduardo');
  // Soltar antes da hora, ou segurar longe dele, não chama ninguém.
  await hold(285, 740, 3500);
  await hold(60, 200, 5600);
  await expect(notice).not.toBeAttached();
  await hold(285, 740, 5600);
  await expect(notice).toBeAttached({ timeout: 10_000 });
});

test('em modo calmo, segurar o dedo no retrato mostra a imagem parada', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'O gesto é do toque.');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  const touch = await page.context().newCDPSession(page);
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 190, y: 480 }],
  });
  await expect(page.locator('img[src="/media/amor.webp"]')).toBeVisible({ timeout: 8000 });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
});

test('um impulso forte de rolagem para na janela até as palavras aparecerem', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'No toque, quem para é o scroll-snap do navegador.');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Encaixar peça' })).toBeVisible({
    timeout: 20_000,
  });
  await page.mouse.move(700, 450);
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 300);
  const menu = page.getByRole('navigation', { name: 'Partes do site' });
  await expect(menu).toBeVisible();
  // O resto do impulso não empurra a pessoa para fora.
  await page.mouse.wheel(0, 600);
  const last = page.locator('[data-toque="3"] span > span').last();
  await expect(last).toHaveCSS('opacity', '1');
  const screens = () => page.evaluate(() => window.scrollY / window.innerHeight);
  expect(await screens()).toBeCloseTo(1, 2);
  // Depois disso a rolagem volta a ser da pessoa, para os dois lados.
  await page.waitForTimeout(1200);
  await page.mouse.wheel(0, 500);
  await expect.poll(screens).toBeGreaterThan(1.4);
  await page.mouse.wheel(0, -1200);
  await expect.poll(screens).toBeLessThan(0.9);
});

test('no celular, o dedo solto perto da janela assenta nela', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'O gesto é do toque.');
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Abertura' })).toHaveAttribute(
    'data-pronto',
    'true',
    { timeout: 20_000 },
  );
  const touch = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
    touch.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: y === undefined ? [] : [{ x: 12, y }],
    });
  const swipe = async () => {
    await send('touchStart', 700);
    for (let y = 600; y >= 50; y -= 110) await send('touchMove', y);
    await send('touchEnd');
  };
  const screens = () => page.evaluate(() => window.scrollY / window.innerHeight);
  await swipe();
  await expect.poll(screens).toBeCloseTo(1, 2);
  // Solta a pessoa assim que as palavras aparecem.
  await expect(page.locator('html')).not.toHaveAttribute('data-chegada');
  await swipe();
  await expect.poll(screens).toBeGreaterThan(1.4);
});

test('o som começa desligado, toca ao encaixar as peças e vale para o violão', async ({ page }) => {
  await page.addInitScript(() => {
    const played: string[] = [];
    Object.assign(window, { played });
    const { start } = AudioBufferSourceNode.prototype;
    AudioBufferSourceNode.prototype.start = function (...when) {
      played.push('nota');
      return start.apply(this, when);
    };
  });
  const notes = () =>
    page.evaluate(() => (window as unknown as { played: string[] }).played.splice(0).length);
  await page.goto('/');
  const place = page.getByRole('button', { name: 'Encaixar peça' });
  await expect(place).toBeVisible({ timeout: 20_000 });
  const opening = page.getByRole('region', { name: 'Abertura' });
  const sound = opening.getByRole('button', { name: 'Som' });
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await place.click();
  expect(await notes()).toBe(0);
  await sound.click();
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  // O acorde de quando o som liga, e depois uma nota por peça; a última traz o acorde.
  await expect.poll(notes).toBe(6);
  await place.click();
  expect(await notes()).toBe(1);
  await place.click();
  expect(await notes()).toBe(1);
  await place.click();
  expect(await notes()).toBe(7);
  // O botão do violão é o mesmo som, e desligar lá desliga tudo.
  await page.locator('#sobre').evaluate((part) => part.scrollIntoView({ behavior: 'instant' }));
  await page.waitForTimeout(1200);
  await page.getByLabel('Fora dele').check();
  const guitar = page.locator('[data-fora=violao]').getByRole('button', { name: 'Som' });
  await expect(guitar).toHaveAttribute('aria-pressed', 'true');
  await guitar.click();
  await expect(guitar).toHaveAttribute('aria-pressed', 'false');
});
