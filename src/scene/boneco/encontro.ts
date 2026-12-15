/** Regras puras do encontro entre o boneco e o cursor vivo. */
import { smooth } from './ritmo.ts';

export interface Point {
  x: number;
  y: number;
}

/** Para onde a cabeça aponta, saturando para o pescoço não torcer. */
export function lookAt(target: Point, face: Point): { yaw: number; pitch: number } {
  return {
    yaw: Math.tanh((target.x - face.x) * 0.55) * 0.75,
    pitch: -Math.tanh((target.y - face.y) * 0.5) * 0.42,
  };
}

/** Quanto cada braço se abre: o do lado do cursor, quando ele está perto. */
export function reachFor(target: Point, shoulders: Point): [number, number] {
  const aside = target.x - shoulders.x;
  const near = 1 - smooth(1.6, 3.6, Math.hypot(aside, target.y - shoulders.y));
  return [near * smooth(0.3, 1.1, -aside), near * smooth(0.3, 1.1, aside)];
}

/**
 * A peça fica na janela depois de solta? Um toque simples troca de lugar;
 * arrastada, vale onde foi largada.
 */
export function staysPlaced(placed: boolean, moved: boolean, overWindow: boolean): boolean {
  return moved ? overWindow : !placed;
}

/** Empurrão que uma peça leva do cursor: forte de perto, zero longe. */
export function push(piece: Point, cursor: Point, reach = 1.5): Point {
  const [dx, dy] = [piece.x - cursor.x, piece.y - cursor.y];
  const distance = Math.hypot(dx, dy) || 1e-6;
  const force = (1 - smooth(0, reach, distance)) * 0.55;
  return { x: (dx / distance) * force, y: (dy / distance) * force };
}

/** Tela em pé ou estreita: a janela ocupa a largura toda e o boneco fica embaixo dela. */
export function isCompact(width: number, height: number): boolean {
  return width / height <= 0.8 || (width <= 840 && height >= 500);
}
