'use client';

import type { RefObject } from 'react';
import type { Textos } from '@/content/pt';
import type { Reacao } from '@/scene/boneco/EncontroStage';
import { Fotos } from './Fotos';
import { Largada } from './Largada';
import { Trabalho } from './Trabalho';
import { Violao } from './Violao';
import styles from './Sobre.module.css';

interface Props {
  t: Textos;
  work: RefObject<HTMLInputElement | null>;
  life: RefObject<HTMLInputElement | null>;
  onReact: (reaction: Reacao) => void;
  onRace: (lights: number, driving: boolean) => void;
}

/** Trabalho e vida no mesmo lugar. A troca é em CSS e funciona sem JavaScript. */
export function Sobre({ t, work, life, onReact, onRace }: Props) {
  return (
    <section id="sobre" className={styles.sobre} data-parte="sobre" aria-label={t.nav.about}>
      <fieldset className={styles.alterna}>
        <legend>{t.toggle.label}</legend>
        <label>
          <input ref={work} type="radio" name="lado" value="trabalho" defaultChecked />
          <span>{t.toggle.work}</span>
        </label>
        <label>
          <input ref={life} type="radio" name="lado" value="fora" />
          <span>{t.toggle.life}</span>
        </label>
      </fieldset>
      <div className={styles.trabalho}>
        <Trabalho t={t.about} onReact={onReact} />
      </div>
      <div className={styles.fora}>
        <Violao t={t.guitar} onReact={onReact} />
        <Fotos t={t.photos} onReact={onReact} />
        <Largada t={t.race} onReact={onReact} onRace={onRace} />
      </div>
    </section>
  );
}
