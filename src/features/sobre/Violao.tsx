'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/capability';
import type { Textos } from '@/content/pt';
import type { Reacao } from '@/scene/boneco/EncontroStage';
import { atravessadas, CORDAS, desvio, forca, repouso, type Toque } from './cordas';
import { StringSound } from './som';
import { useVisivel } from './useVisivel';
import styles from './Fora.module.css';

/** Quanto o vídeo continua depois do último toque nas cordas. */
const PLAY_MS = 4500;

/** Passar pelas cordas faz elas vibrarem, e quem toca no vídeo é Eduardo. */
export function Violao({
  t,
  onReact,
}: {
  t: Textos['guitar'];
  onReact: (reaction: Reacao) => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const strings = useRef<(Toque | null)[]>(Array(CORDAS).fill(null));
  const frame = useRef(0);
  const until = useRef(0);
  const sound = useRef<StringSound | null>(null);
  const [audible, setAudible] = useState(false);

  const wake = useCallback(() => {
    if (frame.current) return;
    const draw = (now: number) => {
      frame.current = 0;
      const surface = canvas.current;
      const context = surface?.getContext('2d');
      if (!surface || !context) return;
      const { clientWidth: width, clientHeight: height } = surface;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const [wide, tall] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (surface.width !== wide) surface.width = wide;
      if (surface.height !== tall) surface.height = tall;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.strokeStyle = getComputedStyle(surface).color;
      let alive = false;
      strings.current.forEach((toque, i) => {
        const x = repouso(i, width);
        const moving = toque !== null && forca(toque, now) > 0.3;
        alive ||= moving;
        // A primeira é a mais grossa, como no violão.
        context.lineWidth = 5 - i * 0.65;
        context.beginPath();
        context.moveTo(x, 0);
        if (toque && moving)
          for (let step = 1; step < 48; step++)
            context.lineTo(x + desvio(toque, i, step / 48, now), (height * step) / 48);
        context.lineTo(x, height);
        context.stroke();
      });
      const playing = now < until.current;
      if (!playing) video.current?.pause();
      if (alive || playing) frame.current = requestAnimationFrame(draw);
    };
    frame.current = requestAnimationFrame(draw);
  }, []);

  const pluck = useCallback(
    (index: number, force: number, at: number) => {
      const now = performance.now();
      strings.current[index] = {
        force: Math.min(40, 12 + force),
        at: Math.min(0.92, Math.max(0.08, at)),
        time: now,
      };
      until.current = now + PLAY_MS;
      void video.current?.play().catch(() => undefined);
      sound.current?.pluck(index);
      onReact('ritmo');
      wake();
    },
    [onReact, wake],
  );

  const strum = useCallback(() => {
    for (let i = 0; i < CORDAS; i++) window.setTimeout(() => pluck(i, 14, 0.6), i * 55);
  }, [pluck]);

  // Ao chegar, um acorde mostra o que as cordas fazem. Ao sair, tudo para.
  useVisivel(
    panel,
    useCallback(
      (visible: boolean) => {
        if (!visible) {
          until.current = 0;
          video.current?.pause();
        } else if (prefersReducedMotion()) wake();
        else strum();
      },
      [strum, wake],
    ),
  );

  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const resize = new ResizeObserver(wake);
    resize.observe(element);
    let last: number | null = null;
    const follow = (clientX: number, clientY: number) => {
      const box = element.getBoundingClientRect();
      const x = clientX - box.left;
      if (last !== null)
        for (const index of atravessadas(last, x, box.width))
          pluck(index, Math.abs(x - last) * 0.35, (clientY - box.top) / box.height);
      last = x;
    };
    const mouse = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') follow(event.clientX, event.clientY);
    };
    // O dedo usa os eventos de toque: eles seguem durante a rolagem da página, sem travá-la.
    const touch = (event: TouchEvent) => {
      const finger = event.touches[0];
      if (event.type === 'touchstart') last = null;
      if (finger) follow(finger.clientX, finger.clientY);
    };
    const leave = () => {
      last = null;
    };
    element.addEventListener('pointermove', mouse);
    element.addEventListener('pointerleave', leave);
    element.addEventListener('touchstart', touch, { passive: true });
    element.addEventListener('touchmove', touch, { passive: true });
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      sound.current?.dispose();
      sound.current = null;
      element.removeEventListener('pointermove', mouse);
      element.removeEventListener('pointerleave', leave);
      element.removeEventListener('touchstart', touch);
      element.removeEventListener('touchmove', touch);
    };
  }, [pluck, wake]);

  const toggleSound = async () => {
    sound.current ??= new StringSound();
    const on = await sound.current.toggle();
    setAudible(on);
    if (on) strum();
  };

  return (
    <div ref={panel} className={`${styles.quadro} ${styles.violao}`} data-fora="violao">
      <canvas ref={canvas} aria-hidden="true" />
      <div className={styles.palavras}>
        <h2>
          {t.title[0]} <span>{t.title[1]}</span>
        </h2>
        <p>{t.text}</p>
        <div className={styles.botoes}>
          <button type="button" onClick={strum}>
            {t.strum}
          </button>
          <button type="button" aria-pressed={audible} onClick={() => void toggleSound()}>
            {t.sound}
          </button>
        </div>
      </div>
      <video
        ref={video}
        src="/media/violao.mp4"
        poster="/media/violao.webp"
        width={576}
        height={864}
        muted
        loop
        playsInline
        preload="none"
        aria-label={t.video}
      />
    </div>
  );
}
