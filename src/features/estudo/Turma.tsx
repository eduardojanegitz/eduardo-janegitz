import { Peca, TURMA } from '@/ui/Peca';
import styles from './Turma.module.css';

export function Turma({ label }: { label: string }) {
  return (
    <ul className={styles.turma} aria-label={label}>
      {TURMA.map(([name], i) => (
        <li key={name}>
          <Peca index={i} />
          <span lang="pt-BR">{name}</span>
        </li>
      ))}
    </ul>
  );
}
