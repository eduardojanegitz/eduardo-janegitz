/** A trajetória vestida no boneco: que objeto acompanha cada degrau. Regras puras. */
export type Fase = 'caixa' | 'headset' | 'notebook';

/** Na ordem dos degraus de `about.path`. Nos anos de estudo ele segue com o objeto do trabalho. */
export const FASES: Fase[] = ['caixa', 'caixa', 'caixa', 'headset', 'notebook', 'notebook'];

/** Rolagem de um degrau ao outro, em pixels: um giro da roda do mouse. Igual ao de `.trilha`. */
export const GAP = 100;
/** Tempo mínimo de um objeto em cena, em milissegundos, para quem rola rápido também o ver. */
export const STAY_MS = 240;

const LAST = FASES.length - 1;
/** O degrau acende com 40% do caminho andado, para a resposta ao gesto ser imediata. */
const EARLY = 0.6;

/** A escada espera na tela: `offset` é quanto já rolou desde que ela parou. Devolve -1 fora dela. */
export function stepWaiting(offset: number): number {
  const place = offset / GAP;
  if (place < -2 || place > LAST + 2) return -1;
  return Math.min(LAST, Math.max(0, Math.floor(place + EARLY)));
}

export interface Passo {
  /** Onde a página está e para onde ela já ia, em pixels. */
  at: number;
  target: number;
  delta: number;
  /** Onde a escada para na tela. */
  start: number;
  /** O objeto acabou de chegar. */
  held: boolean;
}

/**
 * Até onde um gesto da roda pode levar. Na escada, no máximo ao degrau depois do aceso, e um objeto
 * que acabou de chegar não é pulado. Fora dela, a rolagem é livre.
 */
export function stride({ at, target, delta, start, held }: Passo): number {
  const free = target + delta;
  const down = delta > 0;
  // Subindo é o mesmo caminho, contado do último degrau.
  const origin = down ? start : start + LAST * GAP;
  const way = down ? 1 : -1;
  const here = Math.floor(((at - origin) * way) / GAP + EARLY);
  if (here > LAST || (here === LAST && !held)) return free;
  const fases = down ? FASES : FASES.toReversed();
  const next = here < 0 ? 0 : held ? Math.min(here + 1, fases.lastIndexOf(fases[here]!)) : here + 1;
  const limit = origin + way * next * GAP;
  return down ? Math.min(free, limit) : Math.max(free, limit);
}

/** Em lista, vale o último degrau cujo topo passou da linha de leitura. */
export function stepAtLine(tops: number[], bottom: number, line: number): number {
  if (line > bottom) return -1;
  return tops.findLastIndex((top) => top <= line);
}

/** Mola que chega, passa um pouco e assenta. */
export interface Mola {
  at: number;
  speed: number;
}

/** Avança a mola em passos curtos, para o resultado não depender da taxa de quadros. */
export function spring({ at, speed }: Mola, target: number, seconds: number): Mola {
  const steps = Math.max(1, Math.ceil(seconds / 0.004));
  const dt = seconds / steps;
  for (let i = 0; i < steps; i++) {
    speed += (340 * (target - at) - 26 * speed) * dt;
    at += speed * dt;
  }
  const still = Math.abs(target - at) < 0.001 && Math.abs(speed) < 0.01;
  return still ? { at: target, speed: 0 } : { at, speed };
}

/** Uma turma entra em cascata, cada um logo depois do anterior, e sai toda junta. */
export function cascade(
  molas: Mola[],
  wanted: boolean,
  seconds: number,
): { springs: Mola[]; still: boolean } {
  const target = wanted ? 1 : 0;
  const springs = molas.map((mola, i) => {
    const turn = !wanted || i === 0 || molas[i - 1]!.at > 0.3;
    return spring(mola, turn ? target : 0, seconds);
  });
  return { springs, still: springs.every(({ at, speed }) => at === target && speed === 0) };
}
