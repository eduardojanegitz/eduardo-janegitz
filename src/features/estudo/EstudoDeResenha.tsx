import Image from 'next/image';
import type { Estudo } from '@/content/estudo';
import { Peca } from '@/ui/Peca';
import { CurtainLink } from '@/motion/RouteCurtain';
import { Turma } from './Turma';
import styles from './EstudoDeResenha.module.css';

const APP = 'https://www.deresenha.app';
const SCREENS = ['deresenha-jogos', 'deresenha-inicio', 'deresenha-sala'] as const;
/** Quais personagens pousam em cada celular. */
const LANDING = [
  [0, 1, 2],
  [0, 1, 2, 3, 4, 5],
  [3, 4, 5],
];
const PHONES = ['Ana', 'Beto', 'Caio', 'Duda'];
/** Quem recebe a palavra diferente na demonstração. */
const ODD = 'Caio';

export function EstudoDeResenha({ t }: { t: Estudo }) {
  return (
    <main id="conteudo" className={styles.estudo}>
      <header className={styles.capa}>
        <div className={styles.topo}>
          <CurtainLink className={styles.voltar} href={t.back.href}>
            {t.back.label}
          </CurtainLink>
          <a
            className={styles.voltar}
            href={t.other.href}
            hrefLang={t.other.lang}
            lang={t.other.lang}
          >
            {t.other.name}
          </a>
        </div>
        <h1>DeResenha</h1>
        <div className={styles.chamada}>
          <p>{t.intro}</p>
          <a href={APP} target="_blank" rel="noreferrer">
            {t.play}
          </a>
        </div>
        <div className={styles.telas}>
          {SCREENS.map((src, i) => (
            <div key={src}>
              {/* A turma chega da página inicial e pousa nos celulares de fora; em tela estreita,
                  onde eles passam da borda, no do meio. */}
              <div className={styles.pouso} aria-hidden="true">
                {LANDING[i]!.map((n) => (
                  <span key={n} data-pouso={n} data-ri>
                    <Peca index={n} />
                  </span>
                ))}
              </div>
              <Image
                src={`/media/projetos/${src}.webp`}
                width={600}
                height={1231}
                alt={t.screens[src]}
                priority
                unoptimized
              />
            </div>
          ))}
        </div>
      </header>

      <section className={styles.historia} aria-labelledby="historia">
        <h2 id="historia">{t.story.title}</h2>
        <p>{t.story.text}</p>
        {t.story.turns.map(({ title, text }) => (
          <div key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <section className={styles.personagens} aria-labelledby="personagens">
        <h2 id="personagens">{t.story.gang}</h2>
        <Turma label={t.story.pieces} />
        <p>{t.story.names}</p>
      </section>

      <section className={styles.segredo} aria-labelledby="segredo">
        <h2 id="segredo">{t.secret.title}</h2>
        <div className={styles.explica}>
          <p>{t.secret.before}</p>
          <div className={styles.celulares}>
            {PHONES.map((name) => (
              <details key={name} name="celular">
                <summary>
                  <span>{name}</span>
                </summary>
                <p>{name === ODD ? t.secret.words.odd : t.secret.words.common}</p>
              </details>
            ))}
          </div>
          <p>{t.secret.after}</p>
        </div>
      </section>

      <section className={styles.decisoes} aria-label={t.decisionsLabel}>
        {t.decisions.map(({ title, text }) => (
          <article key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </section>

      <footer className={styles.fim}>
        <p>{t.end.text}</p>
        <h2>{t.end.title}</h2>
        <div>
          <a href={APP} target="_blank" rel="noreferrer">
            {t.play}
          </a>
          <CurtainLink href={t.back.href}>{t.end.more}</CurtainLink>
        </div>
      </footer>
    </main>
  );
}
