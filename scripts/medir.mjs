// Mede peso, carregamento e fluidez da página inicial. Precisa da produção rodando:
// node scripts/medir.mjs [url]
import { chromium } from '@playwright/test';

const url = process.argv[2] ?? 'http://localhost:3100/';
const browser = await chromium.launch({
  channel: 'msedge',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'],
});
const phone = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
};
for (const [name, options, slow] of [
  ['desktop', { viewport: { width: 1440, height: 900 } }, false],
  ['celular emulado, 4G lento e processador 4x mais lento', phone, true],
]) {
  const page = await browser.newPage(options);
  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, cls: 0 };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__vitals.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (!entry.hadRecentInput) window.__vitals.cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  if (slow) {
    const client = await page.context().newCDPSession(page);
    await client.send('Network.emulateNetworkConditions', {
      offline: false,
      latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  }
  await page.goto(url);
  await page.waitForSelector('[data-pronto="true"]', { timeout: 90_000 });
  const ready = await page.evaluate(() => Math.round(performance.now()));
  await page.waitForTimeout(2500);
  const result = await page.evaluate(async () => {
    const files = performance.getEntriesByType('resource');
    const kb = (test) =>
      Math.round(files.filter(test).reduce((sum, e) => sum + e.encodedBodySize, 0) / 1024);
    const html = await (await fetch(location.href)).text();
    const initial = (e) => e.name.includes('.js') && html.includes(new URL(e.name).pathname);
    const height = document.documentElement.scrollHeight - innerHeight;
    const frames = await new Promise((resolve) => {
      const list = [];
      const start = performance.now();
      let last = start;
      const step = (now) => {
        list.push(now - last);
        last = now;
        scrollTo({ top: (height * (now - start)) / 6000, behavior: 'instant' });
        if (now - start < 6000) requestAnimationFrame(step);
        else resolve(list.sort((a, b) => a - b));
      };
      requestAnimationFrame(step);
    });
    return {
      jsInicialKB: kb(initial),
      jsCenaKB: kb((e) => e.name.includes('.js') && !initial(e)),
      fontesKB: kb((e) => e.name.includes('.woff2')),
      midiaKB: kb((e) => e.name.includes('/media/')),
      lcpMs: Math.round(window.__vitals.lcp),
      cls: +window.__vitals.cls.toFixed(4),
      quadrosPorSegundo: Math.round(frames.length / 6),
      quadroP95Ms: +frames[Math.floor(frames.length * 0.95)].toFixed(1),
    };
  });
  console.log(name, { ...result, cenaProntaMs: ready });
  await page.close();
}
await browser.close();
