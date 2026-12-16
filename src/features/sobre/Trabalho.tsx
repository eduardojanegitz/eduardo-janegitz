import type { CSSProperties } from 'react';
import type { Textos } from '@/content/pt';
import type { Reacao } from '@/scene/boneco/EncontroStage';
import styles from './Trabalho.module.css';

/** O trabalho na ordem em que um recrutador lê: resumo, provas, caminho e ferramentas. */
export function Trabalho({
  t,
  onReact,
}: {
  t: Textos['about'];
  onReact: (reaction: Reacao) => void;
}) {
  return (
    <>
      <div className={`${styles.quadro} ${styles.resumo}`}>
        <h2>{t.title}</h2>
        <p>{t.intro}</p>
        <dl>
          {t.summary.map(({ label, text }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={`${styles.quadro} ${styles.resolvi}`}>
        <h2>{t.solvedTitle}</h2>
        <div>
          {t.solved.map((item, i) => (
            <details key={item.title} name="resolvi" open={i === 0}>
              <summary onClick={() => onReact('aceno')}>{item.title}</summary>
              <div>
                <p>{item.text}</p>
                <p>{item.link ? <a href={item.link.href}>{item.link.label}</a> : item.where}</p>
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* A trilha é mais alta que o quadro: ele espera na tela enquanto os degraus acendem. */}
      <div className={styles.trilha} data-trilha>
        <div className={`${styles.quadro} ${styles.caminho}`}>
          <h2>{t.pathTitle}</h2>
          <ol>
            {t.path.map(({ year, text }, i) => (
              <li key={year} style={{ '--i': i } as CSSProperties}>
                <strong>{year}</strong>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className={`${styles.quadro} ${styles.uso}`}>
        <h2>{t.toolsTitle}</h2>
        <dl>
          {t.tools.map(({ use, names }) => (
            <div key={use}>
              <dt>{use}</dt>
              <dd>{names}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.ia}>
          <h3>{t.ai.title}</h3>
          <p>{t.ai.text}</p>
          <p>{t.ai.note}</p>
        </div>
      </div>
    </>
  );
}
