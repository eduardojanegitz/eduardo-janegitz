import { smooth } from './ritmo.ts';

/** O fim da página: a janela volta às mãos do boneco. Regras puras, com a rolagem de 0 a 1. */
export interface Despedida {
  /** O boneco sai do lado da janela e volta ao centro. */
  walk: number;
  /** O mesmo avanço da abertura, ao contrário: 1 é a janela em HTML, e no fim ela cabe nas mãos. */
  window: number;
  /** Os braços chegam à janela quando ela já está pequena. */
  arms: number;
  /** Ele está com a janela na mão e sorri. */
  proud: number;
}

export function farewell(scroll: number): Despedida {
  return {
    walk: smooth(0.08, 0.72, scroll),
    window: 1 - 0.62 * Math.min(1, scroll / 0.82),
    arms: smooth(0.5, 0.85, scroll),
    proud: smooth(0.7, 0.95, scroll),
  };
}

/** A assinatura começa a se escrever quando a janela já saiu da frente, e só some bem antes disso. */
export const signs = (scroll: number, signed: boolean): boolean => scroll > (signed ? 0.25 : 0.6);
