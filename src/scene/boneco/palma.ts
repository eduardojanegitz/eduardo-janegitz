/** O "toca aqui": ele oferece a mão, espera, e os dois batem. Regras puras. */

/** Segundos por perto antes de a mão subir: quem só passa não a chama. */
const LINGER = 0.35;
/** Segundos esperando até balançar a mão, e até desistir. */
const TEASE = 1.8;
const GIVE_UP = 6;
/** A mão fica de pé ao menos isto, para não piscar na borda. */
const HOLD = 0.8;
/** Depois da batida: quanto a mão demora a descer. */
const LOWER = 0.75;
/** Quanto ele espera para oferecer de novo: depois de bater, de desistir e de a pessoa se afastar. */
const AGAIN = { batida: 25, desistiu: 25, longe: 8 };
/** Quanto dura o cursor sendo jogado para o lado. */
const RECOIL = 0.8;

/**
 * Onde está o cursor. `solto`: o dedo saiu da tela, e ele continua esperando;
 * `ocupado`: a pessoa ou ele está fazendo outra coisa.
 */
export type Onde = 'longe' | 'perto' | 'mao' | 'solto' | 'ocupado';

export interface Palma {
  fase: 'descanso' | 'espera' | 'batida';
  /** Segundos na fase atual. */
  desde: number;
  /** Segundos de descanso antes da próxima oferta. */
  folga: number;
  /** Segundos seguidos com o cursor por perto. */
  perto: number;
}

export const rest = (folga = 0): Palma => ({ fase: 'descanso', desde: 0, folga, perto: 0 });

export function next(palma: Palma, onde: Onde, seconds: number): Palma {
  const { fase, desde, folga } = palma;
  const near = onde === 'perto' || onde === 'mao';
  const stay = { ...palma, desde: desde + seconds };
  if (fase === 'batida') return desde > LOWER ? rest(AGAIN.batida) : stay;
  if (fase === 'espera') {
    if (onde === 'ocupado') return rest(AGAIN.longe);
    if (onde === 'mao') return { ...palma, fase: 'batida', desde: 0 };
    if (desde > GIVE_UP) return rest(AGAIN.desistiu);
    return onde === 'longe' && desde > HOLD ? rest(AGAIN.longe) : stay;
  }
  // Um toque rápido no celular também conta: o dedo já saiu quando a mão sobe.
  const perto = near || (onde === 'solto' && palma.perto > 0) ? palma.perto + seconds : 0;
  if (desde >= folga && perto >= LINGER) return { fase: 'espera', desde: 0, folga: 0, perto: 0 };
  return { ...stay, perto };
}

export const raised = ({ fase }: Palma): boolean => fase === 'espera' || fase === 'batida';
export const teasing = ({ fase, desde }: Palma): boolean => fase === 'espera' && desde > TEASE;

/** Quanto o cursor foi jogado para o lado, de 0 a 1: sai de uma vez e volta devagar. */
export function recoil(since: number): number {
  if (since <= 0 || since >= RECOIL) return 0;
  const t = since / RECOIL;
  const out = Math.min(1, t / 0.16);
  const back = Math.max(0, (t - 0.45) / 0.55);
  return (1 - (1 - out) ** 2) * (1 - back * back * (3 - 2 * back));
}
