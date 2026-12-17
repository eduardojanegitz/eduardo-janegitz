'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Textos } from '@/content/pt';
import type { Reacao } from '@/scene/boneco/EncontroStage';
import { classifica, ENTRE_LUZES, espera, LUZES } from './reflexo';
import { useVisivel } from './useVisivel';
import styles from './Fora.module.css';

type Fase = 'parado' | 'acendendo' | 'valendo' | 'fim' | 'queimou';

/** Jogo de reflexo com as luzes da largada. */
export function Largada({
  t,
  onReact,
  onRace,
}: {
  t: Textos['race'];
  onReact: (reaction: Reacao) => void;
  /** As luzes acesas, e se a pessoa acabou de largar. */
  onRace: (lights: number, driving: boolean) => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const start = useRef(0);
  const [phase, setPhase] = useState<Fase>('parado');
  const [lights, setLights] = useState(0);
  const [time, setTime] = useState(0);
  const [best, setBest] = useState<number | null>(null);

  const reset = useCallback(() => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  }, []);
  useEffect(() => reset, [reset]);
  useEffect(() => onRace(lights, phase === 'fim'), [lights, onRace, phase]);
  // Quem rola para longe no meio da contagem não volta para uma largada perdida.
  useVisivel(
    panel,
    useCallback(
      (visible: boolean) => {
        if (visible) return;
        reset();
        setLights(0);
        setPhase((now) => (now === 'acendendo' || now === 'valendo' ? 'parado' : now));
      },
      [reset],
    ),
    0.15,
  );

  const goOut = () => {
    setLights(0);
    setPhase('valendo');
    // O tempo conta a partir do quadro em que as luzes apagam na tela.
    start.current = performance.now();
    requestAnimationFrame((now) => {
      start.current = now;
    });
  };

  const press = (stamp: number) => {
    reset();
    if (phase === 'acendendo') {
      setLights(0);
      setPhase('queimou');
      onReact('susto');
    } else if (phase === 'valendo') {
      const result = Math.max(1, Math.round(stamp - start.current));
      setTime(result);
      setBest((now) => Math.min(now ?? result, result));
      setPhase('fim');
      onReact(result < 400 ? 'festa' : 'riso');
    } else {
      setPhase('acendendo');
      for (let i = 1; i <= LUZES; i++)
        timers.current.push(window.setTimeout(() => setLights(i), i * ENTRE_LUZES));
      const dark = LUZES * ENTRE_LUZES + espera(Math.random());
      timers.current.push(window.setTimeout(goOut, dark));
    }
  };

  const message = phase === 'fim' ? t.result[classifica(time)] : t.message[phase];
  const label = phase === 'fim' ? `${time} ms` : t.button[phase];

  return (
    <div ref={panel} className={`${styles.quadro} ${styles.largada}`} data-fora="largada">
      <div className={styles.palavras}>
        <h2>{t.title}</h2>
        <p>{t.text}</p>
      </div>
      <button
        type="button"
        className={styles.semaforo}
        data-fase={phase}
        onPointerDown={(event) => event.button === 0 && press(event.timeStamp)}
        // O teclado chega como clique sem ponteiro.
        onClick={(event) => event.detail === 0 && press(event.timeStamp)}
      >
        <span className={styles.luzes} aria-hidden="true">
          {Array.from({ length: LUZES }, (_, i) => (
            <i key={i} data-acesa={i < lights} />
          ))}
        </span>
        <strong>{label}</strong>
      </button>
      <div className={styles.placar}>
        <p role="status">{message}</p>
        <p>{best === null ? t.more : `${t.best} ${best} ms`}</p>
      </div>
    </div>
  );
}
