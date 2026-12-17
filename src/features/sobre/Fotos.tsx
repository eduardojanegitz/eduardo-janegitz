'use client';

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import Image from 'next/image';
import { prefersReducedMotion } from '@/lib/capability';
import type { Textos } from '@/content/pt';
import type { Reacao } from '@/scene/boneco/EncontroStage';
import { ATRITO, avanca, parada, type Solta } from './arremesso';
import { useVisivel } from './useVisivel';
import styles from './Fora.module.css';

/** O lugar na mesa, de 0 a 1: o que sobra dela depois da foto. `narrow` é no celular. */
const PHOTOS = [
  { src: 'moletom', at: [0.01, 0.04], narrow: [0, 0.03], angle: -7 },
  { src: 'vermelho', at: [0.32, 0.97], narrow: [0.03, 1], angle: 4 },
  { src: 'sol', at: [0.655, 0.2], narrow: [1, 0.97], angle: -3 },
  { src: 'jogo', at: [0.99, 0.02], narrow: [0.97, 0], angle: 6 },
] as const;

const STEP = 28;
const KEYS: Record<string, readonly [number, number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
};
const MAX_SPEED = 3200;

/** Fotos soltas na mesa: dá para pegar, arremessar e embaralhar. */
export function Fotos({
  t,
  onReact,
}: {
  t: Textos['photos'];
  onReact: (reaction: Reacao) => void;
}) {
  const table = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLElement | null)[]>([]);
  const photos = useRef<Solta[]>(
    PHOTOS.map(({ angle }) => ({ x: 0, y: 0, angle, vx: 0, vy: 0, spin: 0 })),
  );
  const held = useRef<{ index: number; x: number; y: number; time: number } | null>(null);
  const frame = useRef(0);
  const top = useRef(PHOTOS.length);
  const dealt = useRef(false);

  const place = useCallback((index: number) => {
    const card = cards.current[index];
    const photo = photos.current[index];
    if (!card || !photo) return;
    card.style.transform = `translate3d(${photo.x}px, ${photo.y}px, 0) rotate(${photo.angle}deg)`;
    // A imagem escorrega dentro da moldura, para o lado contrário do movimento.
    const slide = (speed: number) => `${Math.max(-5, Math.min(5, speed * -0.006))}%`;
    card.style.setProperty('--dx', slide(photo.vx));
    card.style.setProperty('--dy', slide(photo.vy));
  }, []);

  const limits = useCallback((index: number) => {
    const card = cards.current[index]!;
    const box = table.current!;
    return {
      left: -card.offsetLeft,
      right: box.clientWidth - card.offsetLeft - card.offsetWidth,
      top: -card.offsetTop,
      bottom: box.clientHeight - card.offsetTop - card.offsetHeight,
    };
  }, []);

  const wake = useCallback(() => {
    if (frame.current) return;
    let last = performance.now();
    const loop = (now: number) => {
      const seconds = Math.min(0.04, Math.max(0, now - last) / 1000);
      last = now;
      let moving = false;
      photos.current.forEach((photo, i) => {
        if (held.current?.index === i) return;
        if (parada(photo)) Object.assign(photo, { vx: 0, vy: 0, spin: 0 });
        else {
          photos.current[i] = avanca(photo, limits(i), seconds);
          moving = true;
        }
        place(i);
      });
      frame.current = moving ? requestAnimationFrame(loop) : 0;
    };
    frame.current = requestAnimationFrame(loop);
  }, [limits, place]);

  const shuffle = () => {
    const calm = prefersReducedMotion();
    photos.current.forEach((photo, i) => {
      if (calm) {
        const { left, right, top: up, bottom } = limits(i);
        photo.x = left + Math.random() * (right - left);
        photo.y = up + Math.random() * (bottom - up);
        place(i);
        return;
      }
      photo.vx = (Math.random() < 0.5 ? -1 : 1) * (900 + Math.random() * 1500);
      photo.vy = (Math.random() - 0.5) * 2200;
      photo.spin = (Math.random() - 0.5) * 120;
    });
    onReact('foto');
    if (!calm) wake();
  };

  // Na primeira vez elas chegam de baixo, com a velocidade certa para parar no lugar.
  useVisivel(
    table,
    useCallback(
      (visible: boolean) => {
        if (!visible || dealt.current || prefersReducedMotion()) return;
        dealt.current = true;
        photos.current.forEach((photo, i) => {
          // Vem do lado em que há mesa: se encostasse na borda, pararia fora do lugar.
          const { left, right, bottom } = limits(i);
          const from = {
            x: right > -left ? Math.min(60, right) : Math.max(-60, left),
            y: Math.max(0, bottom),
            angle: i % 2 ? 50 : -50,
          };
          Object.assign(photo, {
            x: from.x,
            y: from.y,
            angle: PHOTOS[i]!.angle + from.angle,
            vx: -from.x * ATRITO,
            vy: -from.y * ATRITO,
            spin: -from.angle * ATRITO,
          });
          place(i);
        });
        onReact('riso');
        wake();
      },
      [limits, onReact, place, wake],
    ),
    0.3,
  );

  // Se a janela muda de tamanho, nenhuma fica para fora da mesa.
  useEffect(() => {
    const box = table.current;
    if (!box) return;
    const resize = new ResizeObserver(() => {
      if (!box.offsetWidth) return;
      photos.current.forEach((photo, i) => {
        photos.current[i] = avanca(photo, limits(i), 0);
        place(i);
      });
    });
    resize.observe(box);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [limits, place]);

  const nudge = (index: number, dx: number, dy: number) => {
    const photo = photos.current[index]!;
    const moved = { ...photo, x: photo.x + dx, y: photo.y + dy, vx: 0, vy: 0 };
    const { x, y } = avanca(moved, limits(index), 0);
    Object.assign(photo, { x, y });
    place(index);
  };
  const raise = (index: number) => {
    cards.current[index]!.style.zIndex = String(++top.current);
  };

  const grab = (index: number, event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.presa = '';
    held.current = { index, x: event.clientX, y: event.clientY, time: event.timeStamp };
    Object.assign(photos.current[index]!, { vx: 0, vy: 0, spin: 0 });
    raise(index);
  };
  const drag = (index: number, event: PointerEvent<HTMLElement>) => {
    const grip = held.current;
    if (grip?.index !== index) return;
    const [dx, dy] = [event.clientX - grip.x, event.clientY - grip.y];
    const seconds = Math.max(0.004, (event.timeStamp - grip.time) / 1000);
    const photo = photos.current[index]!;
    photo.vx += (dx / seconds - photo.vx) * 0.4;
    photo.vy += (dy / seconds - photo.vy) * 0.4;
    photo.angle += dx * 0.04;
    held.current = { index, x: event.clientX, y: event.clientY, time: event.timeStamp };
    nudge(index, dx, dy);
  };
  const drop = (index: number, event: PointerEvent<HTMLElement>) => {
    const grip = held.current;
    if (grip?.index !== index) return;
    held.current = null;
    delete event.currentTarget.dataset.presa;
    const photo = photos.current[index]!;
    const speed = Math.hypot(photo.vx, photo.vy);
    // Quem segurou parado antes de soltar não arremessou.
    const thrown = event.timeStamp - grip.time < 90 && !prefersReducedMotion();
    const keep = thrown ? Math.min(1, MAX_SPEED / (speed || 1)) : 0;
    photo.vx *= keep;
    photo.vy *= keep;
    photo.spin = photo.vx * 0.05;
    if (speed * keep > 1100) onReact('susto');
    wake();
  };

  return (
    <div className={`${styles.quadro} ${styles.fotos}`} data-fora="fotos">
      <header>
        <h2>{t.title}</h2>
        <button type="button" onClick={shuffle}>
          {t.shuffle}
        </button>
      </header>
      <div ref={table} className={styles.mesa}>
        {PHOTOS.map(({ src, at, narrow, angle }, i) => (
          <figure
            key={src}
            ref={(element) => {
              cards.current[i] = element;
            }}
            tabIndex={0}
            aria-label={`${t.items[src].label}. ${t.keys}`}
            style={
              {
                '--x': at[0],
                '--y': at[1],
                '--nx': narrow[0],
                '--ny': narrow[1],
                transform: `rotate(${angle}deg)`,
              } as CSSProperties
            }
            onPointerDown={(event) => grab(i, event)}
            onPointerMove={(event) => drag(i, event)}
            onLostPointerCapture={(event) => drop(i, event)}
            onKeyDown={(event) => {
              const step = KEYS[event.key];
              if (!step) return;
              event.preventDefault();
              raise(i);
              nudge(i, ...step);
            }}
          >
            <span>
              <Image
                src={`/media/${src}.webp`}
                width={640}
                height={700}
                alt={t.items[src].alt}
                draggable={false}
                unoptimized
              />
            </span>
            <figcaption>{t.items[src].label}</figcaption>
          </figure>
        ))}
      </div>
      <p className={styles.convite}>{t.hint}</p>
    </div>
  );
}
