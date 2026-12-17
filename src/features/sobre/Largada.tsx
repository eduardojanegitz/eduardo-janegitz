'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import type { Textos } from '@/content/pt';
import type { Reacao } from '@/scene/boneco/EncontroStage';
import { classifica, distancia, ENTRE_LUZES, espera, LUZES, RECORDE } from './reflexo';
import { useVisivel } from './useVisivel';
import styles from './Fora.module.css';

type Fase = 'parado' | 'acendendo' | 'valendo' | 'fim' | 'queimou';

/** Jogo de reflexo com as luzes da largada: um duelo contra o melhor tempo de Eduardo. */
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
      setPhase('fim');
      const outcome = classifica(result);
      if (outcome !== 'chute') setBest((now) => Math.min(now ?? result, result));
      if (outcome === 'ganhou') {
        // Perder assusta primeiro; depois ele comemora com quem ganhou.
        onReact('susto');
        timers.current.push(window.setTimeout(() => onReact('festa'), 650));
      } else onReact('riso');
    } else {
      setPhase('acendendo');
      for (let i = 1; i <= LUZES; i++)
        timers.current.push(window.setTimeout(() => setLights(i), i * ENTRE_LUZES));
      const dark = LUZES * ENTRE_LUZES + espera(Math.random());
      timers.current.push(window.setTimeout(goOut, dark));
    }
  };

  const fill = (text: string, ms: number) => text.replace('{ms}', String(ms));
  const outcome = classifica(time);
  const behind = time - RECORDE;
  const result =
    behind > 0
      ? `${t.result[outcome]} ${fill(t.missing[behind === 1 ? 0 : 1]!, behind)}`
      : t.result[outcome];
  const message = phase === 'fim' ? result : t.message[phase];
  // Com as luzes acesas, os dois esperam na linha de largada.
  const waiting = phase === 'acendendo' || phase === 'valendo';
  const lanes = [waiting ? null : RECORDE, phase === 'fim' && outcome !== 'chute' ? time : null];
  const label = phase === 'fim' ? `${time} ms` : t.button[phase];

  return (
    <div ref={panel} className={`${styles.quadro} ${styles.largada}`} data-fora="largada">
      <div className={styles.palavras}>
        <h2>{t.title}</h2>
        <p>{fill(t.text, RECORDE)}</p>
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
        <span className={styles.duelo} aria-hidden="true">
          {lanes.map((ms, i) => (
            <span key={t.lanes[i]}>
              {t.lanes[i]}
              <span>
                <i
                  data-correu={ms !== null}
                  style={{ '--ate': ms === null ? 0 : distancia(ms) } as CSSProperties}
                >
                  {ms !== null && `${ms} ms`}
                </i>
              </span>
            </span>
          ))}
        </span>
      </button>
      <div className={styles.placar}>
        <p role="status">{message}</p>
        {best !== null && <p>{`${t.best} ${best} ms`}</p>}
      </div>
    </div>
  );
}
