'use client';

import { useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import type { Textos } from '@/content/pt';
import { projects, studies } from '@/content/projects';
import { Sobre } from '@/features/sobre/Sobre';
import { CurtainLink } from '@/motion/RouteCurtain';
import type { Reacao } from '@/scene/boneco/EncontroStage';
import { tapAt } from '@/scene/boneco/passeio';
import { Contatos } from '@/ui/Contatos';
import styles from './Janela.module.css';

interface Props {
  t: Textos;
  current: string;
  /** Conta para a cena 3D o que aconteceu na página. */
  onReact: (reaction: Reacao) => void;
  onRace: (lights: number, driving: boolean) => void;
}

/** A ordem em que o cursor 3D toca as peças, e o instante de cada toque. */
const touch = (index: number) => ({
  'data-toque': index,
  style: { '--toque': `${tapAt(index).toFixed(2)}s` } as CSSProperties,
});

/** A palavra em letras soltas, para cada uma saltar na sua vez. O link guarda o nome inteiro. */
function Letras({ children }: { children: string }) {
  return (
    <span className={styles.letras} aria-hidden="true">
      {[...children].map((letter, i) => (
        <span key={i} style={{ '--letra': i } as CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/**
 * A janela montada na abertura, agora em HTML. A moldura fica presa na tela e o
 * conteúdo rola por baixo dela, sem depender de JavaScript.
 */
export function Janela({ t, current, onReact, onRace }: Props) {
  const life = useRef<HTMLInputElement>(null);
  const work = useRef<HTMLInputElement>(null);

  const nav = [
    ['sobre', t.nav.about],
    ['projetos', t.nav.projects],
    ['contato', t.nav.contact],
  ] as const;

  return (
    <div className={styles.janela} id="janela" data-janela>
      <div className={styles.moldura} data-moldura>
        <div className={styles.luz} aria-hidden="true" />
        <nav aria-label={t.nav.label}>
          {nav.map(([id, label]) => (
            <a key={id} href={`#${id}`} aria-current={current === id ? 'true' : undefined}>
              <span>{label}</span>
            </a>
          ))}
          {/* Leva para a mesma parte no outro idioma. */}
          <a
            className={styles.idioma}
            href={`${t.other.home}${['sobre', 'projetos', 'contato'].includes(current) ? `#${current}` : ''}`}
            hrefLang={t.other.lang}
            lang={t.other.lang}
            aria-label={`${t.other.short}, ${t.other.name}`}
          >
            <span>{t.other.short}</span>
          </a>
        </nav>
        {/* Só aparece quando não há cena 3D ao lado da janela. */}
        <Image
          className={styles.ao_lado}
          src="/media/boneco-lado.webp"
          width={620}
          height={1121}
          alt=""
          unoptimized
        />
      </div>

      <div className={styles.conteudo}>
        <section className={styles.inicio} data-parte="inicio" aria-label={t.start.label}>
          <div>
            <a href="#projetos" className={styles.figura} aria-label={t.nav.projects} {...touch(0)}>
              <Letras>{t.nav.projects}</Letras>
            </a>
            <p>
              <span>{t.start.hint[0]}</span> <span>{t.start.hint[1]}</span>
            </p>
            <a
              href="#sobre"
              className={styles.chave}
              aria-label={t.nav.about}
              {...touch(3)}
              onClick={() => work.current && (work.current.checked = true)}
            >
              <Letras>{t.nav.about}</Letras>
            </a>
            <a
              href="#sobre"
              className={styles.botao}
              aria-label={t.start.life}
              {...touch(1)}
              onClick={() => life.current && (life.current.checked = true)}
            >
              <Letras>{t.start.life}</Letras>
            </a>
            <a href="#contato" className={styles.conversa} aria-label={t.nav.contact} {...touch(2)}>
              <Letras>{t.nav.contact}</Letras>
            </a>
          </div>
        </section>

        <Sobre t={t} work={work} life={life} onReact={onReact} onRace={onRace} />

        <div id="projetos" data-parte="projetos">
          {projects.map(({ slug, name, colors, link, study, screen }) => (
            <article
              key={slug}
              className={styles.projeto}
              data-projeto={slug}
              data-larga={screen.wide}
              style={{ background: colors.background, color: colors.text }}
            >
              <h2>{name}</h2>
              <Image
                className={styles.tela}
                src={`/media/projetos/${slug}.webp`}
                width={screen.width}
                height={screen.height}
                alt={t.projects.items[slug].alt}
                unoptimized
              />
              <div className={styles.rodape}>
                <p>{t.projects.items[slug].text}</p>
                <div>
                  {study && (
                    <CurtainLink gang href={t.study} style={{ boxShadow: 'inset 0 0 0 2px' }}>
                      {t.projects.study}
                    </CurtainLink>
                  )}
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    style={{ background: colors.accents[0], color: colors.ink }}
                  >
                    {t.projects.items[slug].link}
                  </a>
                </div>
              </div>
            </article>
          ))}
          <article className={styles.estudos} data-projeto="estudos">
            <h2>{t.projects.learningTitle}</h2>
            <ul>
              {studies.map(({ slug, name, href }) => (
                <li key={slug}>
                  <a href={href} target="_blank" rel="noreferrer">
                    <Image
                      src={`/media/projetos/${slug}.webp`}
                      width={1300}
                      height={710}
                      alt=""
                      unoptimized
                    />
                    <strong>{name}</strong>
                  </a>
                  <p>{t.projects.learning[slug]}</p>
                </li>
              ))}
            </ul>
          </article>
        </div>

        <section
          id="contato"
          className={styles.contato}
          data-parte="contato"
          aria-label={t.nav.contact}
        >
          <h2>{t.contact.title}</h2>
          <div className={styles.baloes}>
            {t.contact.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <Contatos email={t.contact.email} />
        </section>

        {/* A última página da janela: as peças lisas, iguais às 3D que tomam o lugar delas. */}
        <div className={styles.saida} aria-hidden="true">
          <div>
            <i className={styles.figura} />
            <i className={styles.chave} />
            <i className={styles.botao} />
            <i className={styles.conversa} />
          </div>
        </div>
      </div>
    </div>
  );
}
