import type { CSSProperties } from 'react';
import { marca } from './marca';
import styles from './Assinatura.module.css';

const { viewBox, eduardo, janegitz } = marca.assinatura;

/** O nome escrito à mão. Ao abrir a página, a caneta passa por cada traço uma vez. */
export function Assinatura({ className = '' }: { className?: string }) {
  const write = (strokes: typeof eduardo) =>
    strokes.map(({ d, start, time }) => (
      <path
        key={d}
        d={d}
        pathLength={1}
        style={{ '--inicio': start, '--tempo': time } as CSSProperties}
      />
    ));
  return (
    <svg className={`${styles.assinatura} ${className}`} viewBox={viewBox} aria-hidden="true">
      <g className={styles.eduardo}>{write(eduardo)}</g>
      <g className={styles.janegitz}>{write(janegitz)}</g>
    </svg>
  );
}
