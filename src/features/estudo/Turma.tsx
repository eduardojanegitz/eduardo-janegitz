import styles from './Turma.module.css';

/** As seis peças do DeResenha: forma, cor, cor da base e onde fica o rosto. */
const GANG = [
  ['Bolota', '#ff7d9b', '#d1496b', 'M60 20a42 42 0 1 1 0 84a42 42 0 1 1 0-84z', 62],
  [
    'Tijolo',
    '#ffc23d',
    '#d9960f',
    'M46 22h28q24 0 24 24v32q0 24-24 24H46q-24 0-24-24V46q0-24 24-24z',
    60,
  ],
  ['Pino', '#b8a4ff', '#8c74e0', 'M52 24q8-13 16 0l38 66q6 12-8 12H22q-14 0-8-12z', 74],
  ['Meia-Lua', '#6ec1ff', '#3b94d6', 'M12 92C12 22 108 22 108 92q0 10-10 10H22q-10 0-10-10z', 74],
  ['Cápsula', '#4fc79a', '#2c9670', 'M34 42a26 26 0 0 1 52 0v34a26 26 0 0 1-52 0z', 54],
  [
    'Estrela',
    '#f5924a',
    '#cc6820',
    'M54 22q6-12 12 0l10 20 23 3q12 3 4 12L87 72l4 22q0 12-11 7L60 91l-20 10q-11 5-11-7l4-22-16-15q-8-9 4-12l23-3z',
    62,
  ],
] as const;

export function Turma({ label }: { label: string }) {
  return (
    <ul className={styles.turma} aria-label={label}>
      {GANG.map(([name, color, base, shape, y], i) => (
        <li key={name}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <path d={shape} fill={base} transform="translate(0 9)" />
            <g className={styles.peca}>
              <path d={shape} fill={color} />
              <g stroke="#14241e" strokeWidth="6" strokeLinecap="round" fill="none">
                <path className={styles.serio} d={`M50 ${y - 7}v7M70 ${y - 7}v7M55 ${y + 14}h10`} />
                <path
                  className={styles.riso}
                  d={`M42 ${y - 1}q7-9 14 0M64 ${y - 1}q7-9 14 0M50 ${y + 11}q10 10 20 0`}
                  data-sempre={i === 0}
                />
              </g>
            </g>
          </svg>
          <span lang="pt-BR">{name}</span>
        </li>
      ))}
    </ul>
  );
}
