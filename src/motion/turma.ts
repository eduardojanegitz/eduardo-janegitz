/** A passagem da página inicial ao estudo do DeResenha, levada pelos seis personagens. */

/** Centro e medida de um personagem, em pixels. `size` vale uma unidade da cena. */
export interface Lugar {
  x: number;
  y: number;
  size: number;
}

/** A ordem em que a cena guarda cada personagem, na ordem de `TURMA`. */
const IN_SCENE = [5, 3, 0, 4, 1, 2];
/** O desenho tem 120 de lado, e a Bolota, raio 42; na cena, raio 0,24. */
const UNIT = 0.24 / 42;
const BOX = 120;
const FLY = 560;
const GAP = 45;

let lend: (() => Lugar[] | null) | null = null;

/** Quem tem os personagens na tela avisa de onde eles saem. */
export function lendFrom(source: (() => Lugar[] | null) | null): void {
  lend = source;
}

interface Pose {
  x: number;
  y: number;
  scale: number;
}
const css = ({ x, y, scale }: Pose, turn = 0, tall = 1) =>
  `translate(${x - BOX / 2}px, ${y - BOX / 2}px) rotate(${turn}deg) scale(${scale * (2 - tall)}, ${scale * tall})`;

const poses = new WeakMap<Element, Pose>();

/** Um pulo em arco de onde ele está até o próximo lugar, com um amasso ao cair. */
function hop(piece: HTMLElement, to: Pose, delay: number, turn: number): Promise<Animation> {
  const from = poses.get(piece) ?? to;
  poses.set(piece, to);
  const top = {
    x: (from.x + to.x) / 2,
    y: Math.min(from.y, to.y) - Math.min(innerHeight * 0.14, 130),
    scale: (from.scale + to.scale) / 2,
  };
  return piece.animate(
    [
      { transform: css(from), easing: 'cubic-bezier(0.2, 0.7, 0.5, 1)' },
      { offset: 0.42, transform: css(top, turn, 1.08), easing: 'cubic-bezier(0.5, 0, 0.8, 0.4)' },
      { offset: 0.82, transform: css(to, 0, 1), easing: 'ease-out' },
      { offset: 0.9, transform: css(to, 0, 0.84), easing: 'ease-in-out' },
      { transform: css(to) },
    ],
    { duration: FLY, delay, fill: 'both' },
  ).finished;
}

/** Eles saem de cima do boneco (ou do link, sem a cena) e se juntam no meio da tela. */
export async function leap(stage: HTMLElement, link: Element): Promise<void> {
  const [cover, ...pieces] = [...stage.children] as HTMLElement[];
  const { left, top, width, height } = link.getBoundingClientRect();
  const button = { x: left + width / 2, y: top + height / 2 };
  const spots = lend?.() ?? null;
  const centre = spots
    ? { x: (spots[1]!.x + spots[5]!.x) / 2, y: (spots[1]!.y + spots[5]!.y) / 2 }
    : button;
  stage.style.visibility = 'visible';
  const side = Math.min(innerWidth * 0.145, innerHeight * 0.2, 150);
  const grow = cover!.animate(
    {
      clipPath: [
        `circle(0px at ${centre.x}px ${centre.y}px)`,
        `circle(${Math.hypot(innerWidth, innerHeight)}px at ${centre.x}px ${centre.y}px)`,
      ],
    },
    { duration: 620, delay: 60, easing: 'cubic-bezier(0.6, 0, 0.4, 1)', fill: 'both' },
  ).finished;
  const jumps = pieces.map((piece, i) => {
    const spot = spots?.[IN_SCENE[i]!];
    poses.set(piece, spot ? { ...spot, scale: spot.size * UNIT } : { ...button, scale: 0.01 });
    const to = { x: innerWidth / 2 + (i - 2.5) * side, y: innerHeight / 2, scale: side / BOX };
    return hop(piece, to, i * GAP, i % 2 ? 14 : -14);
  });
  await Promise.all([grow, ...jumps]);
}

/** Na página nova, o verde some e cada um pousa no seu lugar. */
export async function land(stage: HTMLElement | null): Promise<void> {
  if (!stage) return;
  const [cover, ...pieces] = [...stage.children] as HTMLElement[];
  const { dataset } = document.documentElement;
  dataset.voando = '';
  // As telas da capa são abertas por trás do verde: se abrissem durante o voo, ele engasgaria.
  const pictures = [...document.querySelectorAll('main header img')] as HTMLImageElement[];
  const opened = Promise.allSettled(pictures.map((picture) => picture.decode()));
  await Promise.race([opened, new Promise((done) => setTimeout(done, 900))]);
  const fade = cover!.animate({ opacity: [1, 0] }, { duration: 380, fill: 'both' }).finished;
  const jumps = pieces.map((piece, i) => {
    const place = [...document.querySelectorAll(`[data-pouso="${i}"]`)]
      .map((spot) => spot.getBoundingClientRect())
      .find(({ width }) => width > 0);
    // Sem lugar para pousar, ele só encolhe.
    const to = place
      ? { x: place.x + place.width / 2, y: place.y + place.height / 2, scale: place.width / BOX }
      : { ...poses.get(piece)!, scale: 0.01 };
    return hop(piece, to, i * GAP, i % 2 ? -14 : 14);
  });
  await Promise.all([fade, ...jumps]);
  delete dataset.voando;
  stage.style.visibility = '';
  for (const move of stage.getAnimations({ subtree: true })) move.cancel();
}
