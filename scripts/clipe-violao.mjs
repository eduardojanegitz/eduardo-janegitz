// Recorta do vídeo original um trecho sem som que emenda bem no próprio começo.
// Uso: node scripts/clipe-violao.mjs <video.mp4> [início] [fim]
import { createServer } from 'node:http';
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const [file, from = '13.5', to = '26'] = process.argv.slice(2);
const video = readFileSync(file);
const server = createServer((request, response) => {
  if (request.url === '/') return response.setHeader('content-type', 'text/html').end('<p>');
  response.setHeader('content-type', 'video/mp4').end(video);
}).listen(0, '127.0.0.1');
await new Promise((done) => server.once('listening', done));

const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const clip = await page.evaluate(
  async ([from, to]) => {
    const video = document.createElement('video');
    video.muted = true;
    video.src = URL.createObjectURL(await (await fetch('/video')).blob());
    document.body.append(video);
    await new Promise((done) => (video.onloadeddata = done));
    const seek = (time) =>
      new Promise((done) => {
        video.onseeked = done;
        video.currentTime = time;
      });
    // Acha os dois instantes mais parecidos, para a volta não dar um pulo.
    const small = new OffscreenCanvas(36, 64).getContext('2d', { willReadFrequently: true });
    const frames = [];
    for (let time = from; time <= to; time += 0.2) {
      await seek(time);
      small.drawImage(video, 0, 0, 36, 64);
      frames.push({ time, data: small.getImageData(0, 0, 36, 64).data });
    }
    let best = { gap: Infinity };
    for (const a of frames)
      for (const b of frames) {
        if (b.time - a.time < 6) continue;
        let gap = 0;
        for (let i = 0; i < a.data.length; i += 4) gap += Math.abs(a.data[i] - b.data[i]);
        if (gap < best.gap) best = { gap, start: a.time, end: b.time };
      }
    const canvas = document.createElement('canvas');
    Object.assign(canvas, { width: 576, height: 864 });
    const context = canvas.getContext('2d');
    const draw = () => context.drawImage(video, 0, 200, 720, 1080, 0, 0, 576, 864);
    await seek(best.start);
    draw();
    const base64 = async (blob) => {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let text = '';
      for (const byte of bytes) text += String.fromCharCode(byte);
      return btoa(text);
    };
    const poster = await base64(await new Promise((done) => canvas.toBlob(done, 'image/png')));
    const recorder = new MediaRecorder(canvas.captureStream(30), {
      mimeType: 'video/mp4;codecs=avc1.4D401F',
      videoBitsPerSecond: 900_000,
    });
    const parts = [];
    recorder.ondataavailable = (event) => parts.push(event.data);
    recorder.start();
    await video.play();
    while (video.currentTime < best.end) {
      draw();
      await new Promise((done) => video.requestVideoFrameCallback(done));
    }
    recorder.stop();
    await new Promise((done) => (recorder.onstop = done));
    return { ...best, poster, movie: await base64(new Blob(parts)) };
  },
  [Number(from), Number(to)],
);
await browser.close();
server.close();
writeFileSync('public/media/violao.mp4', Buffer.from(clip.movie, 'base64'));
await sharp(Buffer.from(clip.poster, 'base64'))
  .webp({ quality: 80 })
  .toFile('public/media/violao.webp');
console.log(`${clip.start.toFixed(1)} a ${clip.end.toFixed(1)} s`);
