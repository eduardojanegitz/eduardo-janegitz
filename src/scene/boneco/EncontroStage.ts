import {
  DirectionalLight,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import { approach, blinkAt, nodAt, smooth } from './ritmo';
import { loadBody } from './malha';
import { LAMPS, studio } from './luz';
import { momentAt, LENGTH, type Moment } from './abraco';
import { Boneco, type Hugging } from './Boneco';
import { CursorVivo } from './CursorVivo';
import { Estalo } from './Estalo';
import { isCompact, lookAt, reachFor, type Point } from './encontro';
import { next, raised, recoil, rest, teasing, type Onde } from './palma';
import { awaits, strideAt } from './passeio';
import type { Visita } from './Visita';
import type { Lugar } from '@/motion/turma';
import { DROWSY, YAWN, yawnAt, type Bocejo } from './bocejo';
import { farewell } from './despedida';
import type { Fase } from './fases';
import { Hobbies } from './Hobbies';
import type { Hobby } from './hobby';
import { Montagem, type Area, type Hold } from './montagem';
import { Produtos, type Produto } from './Produtos';
import { Trajetoria } from './Trajetoria';

const FOV = 22;
const SCALE = 2.25;
/** Plano em que o cursor anda. */
const PLANE = 1.45;
/** Tamanho dela perto dele, quanto desce ao lado dele e quanto se aninha a mais no abraço. */
const VISIT = { scale: 0.92, drop: 0.1, tuck: 0.2 };
/** Giro do corpo dele na direção dela, em radianos. */
const TURN = 1.1;
/** Largura dos dois abraçados e quanto disso fica à esquerda do centro dele. */
const PAIR = { width: 1.56, left: 1.06 };
const AWAKE_MS = 5000;
/** Parte do site que cada peça abre, na ordem da montagem. */
const DOORS = ['projetos', 'sobre', 'sobre', 'contato'];

/** O que acontece na página e o boneco percebe. */
export type Reacao = 'ritmo' | 'riso' | 'festa' | 'susto' | 'aceno' | 'foto';

interface Events {
  onComplete: (complete: boolean) => void;
  /** Uma peça encaixou: quantas já são, e se a janela ficou pronta. */
  onFit: (count: number, complete: boolean) => void;
  /** As mãos bateram no "toca aqui". */
  onClap: () => void;
  /** A janela pronta foi clicada: leva à parte escolhida. */
  onEnter: (part: string) => void;
}
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** O encontro: o boneco, o cursor de quem visita e as peças que os dois mexem. */
export class EncontroStage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 1, 40);
  private readonly observer: ResizeObserver;
  private readonly cursor = new CursorVivo();
  private readonly pieces = new Montagem();
  private boneco: Boneco | null = null;
  private frame = 0;
  private last = 0;
  private awakeUntil = 0;
  private compact = false;
  /** Altura do rosto na cena: no celular o nome ocupa menos e ele sobe. */
  private readonly opening = { x: 0, y: -0.72 };
  private readonly rosto = { x: 0, y: -0.72 };
  private pointer: { x: number; y: number } | null = null;
  private readonly at = new Vector3(1.35, -0.2, PLANE);
  private readonly tilt: [number, number] = [0, 0];
  private greeting = -1e5;
  private press = 0;
  private size = 0.72;
  private joy = 0;
  private startle = 0;
  private cheer = 0;
  private nod = 0;
  /** Embalo da música: sobe a cada corda tocada. */
  private groove = 0;
  private disposed = false;
  /** O sono da noite: quando alguém mexe, a espera recomeça. Ele boceja uma vez só. */
  private drowsy = 0;
  private yawned = -1e5;
  /** 0 na abertura, 1 quando a janela virou o site. */
  private progress = 0;
  /** A despedida: 0 na última página da janela, 1 com ela nas mãos do boneco. */
  private ending = 0;
  /** 1 com a janela nas mãos; a visita a faz largar. */
  private grip = 1;
  /** O objeto da fase da trajetória que está na tela. */
  private phase: Fase | null = null;
  private path: Trajetoria | null = null;
  /** O quadro de "Fora dele" que está na tela, e o objeto de cada um. */
  private hobby: Hobby | null = null;
  private hobbies: Hobbies | null = null;
  /** O projeto que está na janela, e o objeto de cada um. */
  private work: Produto | null = null;
  private readonly products = new Produtos();
  private box: Box | null = null;
  /** A janela está chegando: o cursor vai na frente e espera sobre a primeira peça. */
  private first: Point | null = null;
  private part = '';
  /** O passeio do cursor pelas peças: onde tocar, em pixels, e de onde ele saiu. */
  private tour: { stops: () => Point[]; since: number; leg: number; from: Point } | null = null;

  private visitor: Promise<Visita> | null = null;
  /** A visita em cena e o instante em que entrou. */
  private guest: { visita: Visita; since: number } | null = null;
  private calling = false;
  private five = rest();
  private fiveAt = 0;
  /** Onde foi o clique: no celular o dedo sai antes de a seta chegar. */
  private tapped: Onde | null = null;
  private slapped = -1e5;
  private readonly burst = new Estalo();

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly events: Events,
    private night = false,
  ) {
    this.renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.scene.environment = studio(this.renderer);
    const lamp = LAMPS[night ? 'noite' : 'dia'];
    this.scene.environmentIntensity = lamp.ambient;
    const key = new DirectionalLight(...lamp.key);
    key.position.set(-3.2, 4.6, 6);
    key.target.position.set(0, -0.6, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.radius = 6;
    key.shadow.normalBias = 0.03;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 3, bottom: -4, near: 2, far: 15 });
    const rim = new DirectionalLight(...lamp.rim);
    rim.position.set(4, 2.5, -4);
    this.scene.add(key, key.target, rim, this.cursor.group, this.pieces.group, this.burst.group);
    this.scene.add(this.products.group);
    this.observer = new ResizeObserver(() => this.resize());
  }

  async start(): Promise<void> {
    const [body, color, relief] = await Promise.all([
      loadBody('/media/boneco.bin'),
      loadTexture('/media/boneco-cor.webp'),
      loadTexture('/media/boneco-relevo.webp'),
    ]);
    color.colorSpace = SRGBColorSpace;
    const boneco = new Boneco(body, { color, relief });
    if (this.disposed) {
      boneco.dispose();
      return;
    }
    this.boneco = boneco;
    this.path = new Trajetoria(boneco);
    this.hobbies = new Hobbies(boneco);
    this.scene.add(boneco.group);
    this.observer.observe(this.canvas);
    this.resize();
    await this.renderer.compileAsync(this.scene, this.camera);
  }

  /** O aceno da chegada é o único gesto que ninguém pediu. */
  greet(): void {
    this.greeting = performance.now();
    this.wake();
  }

  /** x e y de -1 a 1 dentro do palco, com y para cima. */
  move(x: number, y: number): void {
    this.pointer = { x, y };
    this.wake();
  }

  /** A rolagem: avanço da abertura, lugar da janela em HTML e parte em que se está. */
  travel(progress: number, box: Box, part: string, first: Point | null, ending = 0): void {
    if (part !== this.part) {
      // Ao chegar no contato ele acena; nas outras partes, concorda com a cabeça.
      if (part === 'contato') this.greeting = performance.now();
      else if (part && this.part) this.nod = 1;
    }
    // Quem já foi para outra parte não espera o passeio terminar.
    if (part !== 'inicio') this.tour = null;
    this.first = awaits(this.progress, progress, this.first !== null) ? first : null;
    // Chegou ao fim com a janela na mão: ele ri uma vez.
    if (ending > 0.9 && this.ending <= 0.9) this.joy = 2.2;
    Object.assign(this, { progress, box, part, ending });
    this.wake(900);
  }

  /** A janela virou o site: o cursor toca em cada peça, e a palavra dela aparece. */
  visit(stops: () => Point[]): void {
    const { x, y } = this.at;
    this.first = null;
    this.tour = { stops, since: performance.now(), leg: 0, from: { x, y } };
    this.wake(900);
  }

  /** Baixa a visita. As primeiras letras já chamam, para ela não atrasar. */
  prepare(): Promise<Visita> {
    this.visitor ??= import('./Visita')
      .then(({ Visita }) => Visita.load(loadTexture))
      .catch((error: unknown) => {
        this.visitor = null;
        throw error;
      });
    return this.visitor;
  }

  /** Alguém digitou a palavra. Devolve falso se a visita já estiver aqui. */
  async call(): Promise<boolean> {
    if (this.guest || this.calling || !this.boneco) return false;
    this.calling = true;
    try {
      const visita = await this.prepare();
      if (this.disposed) return false;
      this.scene.add(visita.group, visita.hearts);
      await this.renderer.compileAsync(this.scene, this.camera);
      this.tour = null;
      this.guest = { visita, since: performance.now() };
      this.wake(LENGTH * 1000 + 400);
      return true;
    } finally {
      this.calling = false;
    }
  }

  /** Ela anda pela cena e os dois se procuram. Devolve o que muda nele. */
  private host(now: number, seconds: number): { moment: Moment; pose: Hugging } | null {
    const { guest, boneco } = this;
    if (!guest || !boneco) return null;
    const { visita } = guest;
    const t = (now - guest.since) / 1000;
    if (t > LENGTH) {
      this.scene.remove(visita.group, visita.hearts);
      this.guest = null;
      return null;
    }
    const moment = momentAt(t);
    const { position, scale } = boneco.group;
    // Na abertura do celular ele ocupa a tela toda: encolhe e vai para o lado, para os dois caberem.
    const half = this.project({ x: 1, y: 0 }, 0).x;
    const full = scale.x;
    const fit = Math.min(1, (half * 2) / (PAIR.width * full));
    const size = full * (1 + (fit - 1) * moment.step);
    scale.setScalar(size);
    position.y += 0.435 * (full - size);
    const aside = Math.max(position.x - 0.24 * size, PAIR.left * size - half);
    position.x += (aside - position.x) * moment.step;
    // Dentro da janela, em tela estreita, os dois sobem, para o abraço caber acima da borda.
    if (this.compact) position.y += 0.3 * moment.step * size * this.progress;
    const beside = boneco.group.position.x - moment.gap * size;
    const outside = this.project({ x: -1, y: 0 }, 0).x - 0.75 * size;
    visita.group.scale.setScalar(size * VISIT.scale);
    visita.group.rotation.y = moment.facing;
    visita.group.position.set(
      outside + (beside - outside) * moment.near,
      boneco.group.position.y + (moment.hop * 0.05 - VISIT.drop - VISIT.tuck * moment.tuck) * size,
      (moment.front + 0.5 * (1 - moment.near)) * size,
    );
    visita.group.updateMatrixWorld(true);
    const hands: [Vector3, Vector3] = [
      // Os braços dela passam por baixo dos dele, em volta da cintura.
      boneco.spot(0.16, -0.2, -0.1),
      boneco.spot(-0.06, -0.1, -0.02),
    ];
    visita.update(moment, t, hands, seconds);
    visita.float(boneco.cheek(), t, size);
    return {
      moment,
      pose: {
        turn: -TURN * smooth(1, 2.2, t) * (1 - smooth(5.9, 7, t)),
        roll: 0.1 * moment.tuck,
        hug: moment.hug,
        // A mão de trás segura a cintura; a da frente, o ombro.
        hands: [visita.spot(0.16, 0.02, 0.16), visita.spot(-0.36, 0.04, 0.06)],
        shut: moment.shut.him,
        blush: moment.blush,
      },
    };
  }

  /** Para onde ele olha durante a visita: para ela, e para a frente na hora do beijo. */
  private meet(
    { moment, pose }: { moment: Moment; pose: Hugging },
    gaze: { yaw: number; pitch: number },
  ): void {
    // Quanto mais o corpo já virou para ela, menos a cabeça precisa virar.
    const toward = -0.75 * moment.near * (1 + pose.turn / TURN);
    gaze.yaw = toward + 0.7 * moment.tuck + 0.85 * moment.kiss;
    gaze.pitch = 0.04 * moment.hug;
  }

  /** Ele só reage dentro da janela; na abertura, quem manda é a montagem. `long` sustenta o gesto. */
  react(reaction: Reacao, long = false): void {
    if (this.progress < 0.995) return;
    if (reaction === 'ritmo') {
      this.groove = long ? 1.3 : Math.min(1, this.groove + 0.35);
      if (this.hobby === 'violao') this.hobbies?.play();
    } else if (reaction === 'foto') {
      this.joy = 1;
      this.hobbies?.shoot();
    } else if (reaction === 'riso') this.joy = 1;
    else if (reaction === 'festa') this.cheer = this.joy = 1;
    else if (reaction === 'susto') this.startle = long ? 4 : 1;
    else this.nod = 1;
    this.wake(900);
  }

  /** A trajetória: cada fase traz um objeto, e fora dela ele fica de mãos livres. */
  dress(phase: Fase | null): void {
    if (phase === this.phase) return;
    this.phase = phase;
    this.wake(1500);
  }

  /** "Fora dele": cada quadro traz um objeto. */
  hold(hobby: Hobby | null): void {
    if (hobby === this.hobby) return;
    this.hobby = hobby;
    this.wake(1500);
  }

  /** A largada: as luzes acesas se repetem no volante, e ao correr ele o vira. */
  race(lights: number, driving: boolean): void {
    this.hobbies?.light(lights);
    if (driving) this.hobbies?.drive();
    this.wake(900);
  }

  /** Cada projeto traz o seu objeto. */
  show(project: Produto | null): void {
    if (project === this.work) return;
    this.work = project;
    this.wake(1500);
  }

  leave(): void {
    this.pointer = null;
    this.wake();
  }

  /** Clique: o cursor afunda, as peças respondem e, se for nele, o boneco ri. */
  click(): void {
    // Sem `box`, a cena ainda não sabe onde a página está: o clique é da página.
    const opening = this.box !== null && this.progress < 0.04;
    this.press = 1;
    if (this.pointer) {
      const find = this.find(this.pointer);
      const { x, y } = find(PLANE);
      if (this.slap(find)) return this.wake();
      if (this.progress > 0.995 && this.products.click(find(this.products.group.position.z))) {
        this.joy = Math.max(1, this.joy);
        return this.wake();
      }
      if (opening && this.pieces.complete && this.pieces.covers(find(0))) {
        this.events.onEnter(DOORS[this.pieces.hit(find)] ?? 'janela');
      } else if (opening && this.pieces.grab(find)) {
        this.joy = 0;
      } else if (Math.abs(x - this.rosto.x) < 1.15 && y < this.rosto.y + 1.2) {
        this.joy = Math.max(1, this.joy);
        this.tapped = 'perto';
      } else if (opening) {
        this.startle = 1;
        this.boneco?.blink();
      }
    }
    this.wake();
  }

  /** O clique foi na mão erguida? */
  private slap(find: (z: number) => Vector3): boolean {
    const { boneco } = this;
    if (!boneco || this.five.fase !== 'espera') return false;
    const palm = boneco.palm();
    const { x, y } = find(palm.z);
    if (Math.hypot(x - palm.x, y - palm.y) > 0.2 * boneco.group.scale.x) return false;
    this.tapped = 'mao';
    if (this.progress < 0.04) this.at.copy(find(PLANE));
    return true;
  }

  /** A turma do DeResenha sai da cena para outra página. Devolve onde cada um estava, em pixels. */
  lend(): Lugar[] | null {
    const gang = this.products.gang();
    if (!gang) return null;
    const { left, top, width, height } = this.canvas.getBoundingClientRect();
    const pixel = (point: Vector3) => {
      const { x, y } = point.project(this.camera);
      return { x: left + ((x + 1) / 2) * width, y: top + ((1 - y) / 2) * height };
    };
    const spots = gang.map(({ at, size }) => {
      const side = pixel(at.clone().add(new Vector3(size, 0, 0)));
      const { x, y } = pixel(at);
      return { x, y, size: side.x - x };
    });
    this.products.group.visible = false;
    this.wake();
    return spots;
  }

  /** O ponteiro está sobre o objeto de um projeto? */
  get playable(): boolean {
    if (!this.pointer || this.progress < 0.995 || this.guest) return false;
    return this.products.touches(this.find(this.pointer)(this.products.group.position.z));
  }

  /** O ponto da tela (de -1 a 1) está sobre o boneco? */
  touches(point: Point): boolean {
    if (!this.boneco) return false;
    const size = this.boneco.group.scale.x;
    const { x, y } = this.find(point)(PLANE);
    return Math.abs(x - this.rosto.x) < 0.5 * size && y < this.rosto.y + 0.6 * size;
  }

  /** Solta o que estiver na mão. */
  release(cancelled = false): void {
    if (this.pointer && this.pieces.release(this.project(this.pointer), cancelled)) this.cheers();
    this.report();
    this.wake();
  }

  get holding(): boolean {
    return this.pieces.holding;
  }

  /** O mesmo jogo pelo teclado: encaixa uma peça por vez. */
  step(): void {
    this.pieces.placeNext();
    this.cheers();
    this.report();
    this.wake();
  }

  private cheers(): void {
    this.events.onFit(this.pieces.count, this.pieces.complete);
    if (this.pieces.complete) this.cheer = this.joy = 1;
    else this.nod = 1;
  }

  private report(): void {
    this.events.onComplete(this.pieces.complete);
  }

  /** Ninguém mexe há um tempo e é noite: ele boceja, se estiver de mãos e boca livres. */
  private yawn(): void {
    const idle = this.progress < 0.04 || this.progress > 0.995;
    const busy =
      this.guest ||
      this.tour ||
      this.phase ||
      this.hobby ||
      this.pieces.holding ||
      raised(this.five);
    if (document.hidden || !idle || busy || this.ending > 0) return;
    this.wake(YAWN * 1000 + 300);
    window.clearTimeout(this.drowsy);
    this.night = false;
    this.yawned = performance.now();
  }

  wake(duration = AWAKE_MS): void {
    window.clearTimeout(this.drowsy);
    if (this.night && !this.disposed)
      this.drowsy = window.setTimeout(() => this.yawn(), DROWSY * 1000);
    this.awakeUntil = Math.max(this.awakeUntil, performance.now() + duration);
    if (this.frame || !this.boneco) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.loop);
  }

  dispose(): void {
    this.disposed = true;
    window.clearTimeout(this.drowsy);
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.path?.dispose();
    this.hobbies?.dispose();
    this.products.dispose();
    this.boneco?.dispose();
    this.cursor.dispose();
    this.burst.dispose();
    void this.visitor?.then((visita) => visita.dispose()).catch(() => undefined);
    this.pieces.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.compact = isCompact(width, height);
    this.pieces.round = Math.min(30, Math.max(16, width * 0.02));
    // Em telas mais quadradas a câmera recua até a janela e as peças caberem.
    const span = this.compact
      ? Math.max(5.6, 2.5 / this.camera.aspect)
      : Math.max(4.3, 6.8 / this.camera.aspect);
    this.opening.y = this.compact ? -0.12 : span * 0.2 - 1.58;
    const centre = this.compact ? -0.2 : -0.42;
    this.camera.position.set(0, centre + 0.1, span / 2 / Math.tan((FOV * Math.PI) / 360));
    this.camera.lookAt(0, centre, 0);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.draw(0);
  }

  private readonly loop = (): void => {
    const now = performance.now();
    const moving = this.draw(Math.min(0.05, (now - this.last) / 1000));
    this.last = now;
    this.frame = moving || now < this.awakeUntil ? requestAnimationFrame(this.loop) : 0;
  };

  /** Ponto da cena sob o ponteiro, no plano em que o cursor anda. */
  private project({ x, y }: { x: number; y: number }, plane = PLANE): Vector3 {
    const { position } = this.camera;
    const ray = new Vector3(x, y, 0.5).unproject(this.camera).sub(position);
    return ray.multiplyScalar((plane - position.z) / ray.z).add(position);
  }

  private find(pointer: { x: number; y: number }): (z: number) => Vector3 {
    return (z) => this.project(pointer, z);
  }

  /** O retângulo da janela em HTML, medido na cena. */
  private area(): Area | null {
    const { box, canvas } = this;
    if (!box) return null;
    const at = (x: number, y: number) =>
      this.project(
        { x: (x / canvas.clientWidth) * 2 - 1, y: 1 - (y / canvas.clientHeight) * 2 },
        0.05,
      );
    const start = at(box.left, box.top);
    const end = at(box.left + box.width, box.top + box.height);
    return {
      x: (start.x + end.x) / 2,
      y: (start.y + end.y) / 2,
      width: end.x - start.x,
      height: start.y - end.y,
      pixel: (end.x - start.x) / (box.width || 1),
    };
  }

  /** Do centro da abertura para o lado da janela, ou para baixo dela no celular. */
  private placeBoneco(boneco: Boneco, aside: number): void {
    const { box, canvas, rosto, opening } = this;
    const free = box ? (box.left + box.width + canvas.clientWidth) / canvas.clientWidth - 1 : 0.7;
    const bottom = this.project({ x: 0, y: -1 }, 0).y;
    const corner = this.compact
      ? { x: 0.62, y: bottom + 0.58 }
      : { x: this.project({ x: free, y: 0 }, 0).x + 0.06, y: bottom + 1.55 };
    const scale = SCALE * (1 + ((this.compact ? 0.6 : 0.76) - 1) * aside);
    rosto.x = opening.x + (corner.x - opening.x) * aside;
    rosto.y = opening.y + (corner.y - opening.y) * aside;
    boneco.group.scale.setScalar(scale);
    // Os olhos do modelo ficam em y = 0,435.
    boneco.group.position.set(rosto.x, rosto.y - 0.435 * scale, 0);
  }

  /** Acima da cabeça dele, sem passar da faixa livre; no celular, ao lado. Devolve quanto há em cena. */
  private placeProducts(seconds: number): number {
    const { group } = this.products;
    const { rosto, box, canvas, compact } = this;
    const right = this.project({ x: 1, y: 0 }, 0.5).x;
    const edge = box ? ((box.left + box.width) / canvas.clientWidth) * 2 - 1 : 0;
    const free = right - this.project({ x: edge, y: 0 }, 0.5).x;
    const scale = compact ? 0.95 : Math.min(1.72, free / 1.2);
    group.scale.setScalar(scale);
    // No meio da faixa livre, que nem sempre é o meio dele.
    const middle = compact ? rosto.x - 1.1 : right - free / 2;
    group.position.set(middle, rosto.y + (compact ? 0.02 : 1.56), 0.2);
    // Acompanham de leve o ponteiro de quem visita.
    const { x, y } = this.pointer ?? { x: 0, y: 0 };
    group.rotation.y = approach(group.rotation.y, x * 0.22, 6, seconds);
    group.rotation.x = approach(group.rotation.x, -y * 0.12, 6, seconds);
    return this.products.shown;
  }

  /** O lugar dele na despedida: no centro, menor, com espaço para a janela e os botões. */
  private finale(): { x: number; y: number; size: number } {
    const { compact, opening, canvas } = this;
    if (!compact) return { x: 0, y: opening.y + 0.14, size: SCALE * 0.74 };
    // No celular ele aparece inteiro, e os sapatos ficam acima dos botões (cerca de 130 px).
    const y = opening.y + 0.26;
    const floor = this.project({ x: 0, y: -1 + 260 / canvas.clientHeight }, 0).y;
    return { x: 0, y, size: Math.min(SCALE * 0.67, (y - floor) / 1.36) };
  }

  /** A janela pequena, na frente do peito dele. */
  private chest(): Hold {
    const { x, y, size } = this.finale();
    return { at: [x, y - 0.69 * size, 0.5 * size], scale: 0.26 * size };
  }

  /** Ponto da cena sob um pixel da tela, no plano do cursor. */
  private pixel({ x, y }: Point): Vector3 {
    const { clientWidth, clientHeight } = this.canvas;
    return this.project({ x: (x / clientWidth) * 2 - 1, y: 1 - (y / clientHeight) * 2 });
  }

  /** Posição do cursor no passeio. Sem passeio, devolve nulo. */
  private stroll(now: number): Point | null {
    const { tour, at } = this;
    if (!tour) return null;
    const stops = tour.stops();
    const { leg, amount, lift } = strideAt((now - tour.since) / 1000, stops.length);
    if (leg !== tour.leg) {
      tour.leg = leg;
      tour.from = { x: at.x, y: at.y };
      this.press = 1;
    }
    const stop = stops[leg];
    if (!stop) {
      this.tour = null;
      this.nod = 1;
      return null;
    }
    const to = this.pixel(stop);
    return {
      x: tour.from.x + (to.x - tour.from.x) * amount,
      y: tour.from.y + (to.y - tour.from.y) * amount + lift * 0.22,
    };
  }

  /** Onde o cursor está em relação à mão. Na abertura vale a ponta da seta; na janela, o ponteiro. */
  private whereabouts(boneco: Boneco, now: number): Onde {
    const { progress, pointer, rosto } = this;
    const settled = progress < 0.04 || progress > 0.995;
    const busy = this.guest || this.tour || this.first || this.pieces.holding || this.cheer > 0.1;
    // No celular, dentro da janela, a mão ficaria fora da tela.
    const hidden = this.compact && progress > 0.5;
    const full = this.phase || this.hobby;
    if (!settled || busy || hidden || full || this.ending > 0 || now - this.greeting < 2800)
      return 'ocupado';
    if (!pointer) return 'solto';
    const palm = boneco.palm();
    const size = boneco.group.scale.x;
    const away = (from: Point, x: number, y: number) => {
      const at = this.project(from, palm.z);
      return Math.hypot(at.x - x, at.y - y) / size;
    };
    const tip = progress > 0.5 ? pointer : this.at.clone().project(this.camera);
    if (this.five.desde > 0.25 && away(tip, palm.x, palm.y) < 0.16) return 'mao';
    return away(pointer, rosto.x + 0.25 * size, rosto.y - 0.2 * size) < 0.62 ? 'perto' : 'longe';
  }

  /** Ele oferece a mão a quem chega perto, e os dois batem. */
  private highFive(boneco: Boneco, now: number, seconds: number): boolean {
    const before = this.five.fase;
    const where = this.whereabouts(boneco, now);
    const onde = where === 'ocupado' ? where : (this.tapped ?? where);
    this.tapped = null;
    // Relógio de verdade: a espera entre uma oferta e outra conta também com a cena dormindo.
    this.five = next(this.five, onde, (now - this.fiveAt) / 1000);
    this.fiveAt = now;
    if (this.five.fase === 'batida' && before === 'espera') {
      boneco.slap();
      this.events.onClap();
      this.slapped = now;
      this.press = 1;
      // Acima de 1, o sorriso demora mais a passar.
      this.joy = 2.2;
      this.burst.at(boneco.palm().add(new Vector3(0, 0, 0.3)));
    }
    return this.burst.update(seconds) || raised(this.five) || now - this.slapped < 900;
  }

  /** As mãos apertam a janela pelos lados, com o polegar por cima da borda. */
  private carry({ at: [x, y, z], scale }: Hold, hug: number): Hugging {
    const side = (way: number) => new Vector3(x + way * 1.14 * scale, y - 0.25 * scale, z);
    const hands: [Vector3, Vector3] = [side(-1), side(1)];
    return { turn: 0, roll: 0.05 * hug, hug, hands, grip: 0.8, shut: 0, blush: 0 };
  }

  /** A mão direita da tela cobre um lado da boca; a outra fica onde estava. */
  private sleep(boneco: Boneco, { open, shut, hand, lean }: Bocejo): Hugging {
    const hands: [null, Vector3] = [null, boneco.spot(0.2, 0.06, 0.36)];
    return { turn: 0, roll: 0.08 * lean, hug: hand, hands, shut, blush: 0, yawn: open };
  }

  private draw(seconds: number): boolean {
    const { boneco, at, tilt } = this;
    if (!boneco) return false;
    const now = performance.now();
    const aside = smooth(0.3, 0.95, this.progress);
    this.placeBoneco(boneco, aside);
    const docked = this.progress > 0.3;
    const { ending, rosto } = this;
    const { walk, window: shrunk, arms, proud } = farewell(ending);
    if (ending > 0) {
      const { x, y, size } = this.finale();
      const full = boneco.group.scale.x + (size - boneco.group.scale.x) * walk;
      rosto.x += (x - rosto.x) * walk;
      rosto.y += (y - rosto.y) * walk;
      boneco.group.scale.setScalar(full);
      boneco.group.position.set(rosto.x, rosto.y - 0.435 * full, 0);
    }
    const home = this.compact ? { x: 0.62, y: -0.55 } : { x: 1.02, y: -0.3 };
    // Sem ponteiro, a seta sobe para não ficar na frente da mão erguida.
    if (raised(this.five))
      Object.assign(home, this.compact ? { x: 0.76, y: 0.7 } : { x: 1.3, y: 0.7 });
    // Dentro da janela o ponteiro normal volta, e a seta fica ao lado do boneco.
    const dock = this.compact
      ? { x: this.rosto.x - 1.12, y: this.rosto.y + 0.3 }
      : { x: this.rosto.x - 0.2, y: this.rosto.y + 1.75 };
    // Com a visita em cena ele larga tudo para o abraço.
    const dressing = this.path?.update(this.guest ? null : this.phase, this.compact, seconds);
    const free = (this.path?.stacked ?? 0) < 0.5;
    const hobby = this.guest ? null : this.hobby;
    const playing = this.hobbies?.update(hobby, this.compact, free, seconds);
    const stacked = Math.max(this.path?.stacked ?? 0, this.hobbies?.stacked ?? 0);
    // No celular só a cabeça dele aparece: o objeto fica ao lado, e a seta, em cima.
    if (this.compact) {
      dock.x -= 0.08 * stacked;
      dock.y += 0.52 * stacked;
    }
    const presenting = this.products.update(this.guest ? null : this.work, this.compact, seconds);
    const shown = this.placeProducts(seconds);
    // Com o objeto no alto, a seta desce para a mão dele; no celular, dá lugar a ele.
    const hand = this.compact ? { x: -1.9, y: -1.2 } : { x: -1, y: -0.42 };
    dock.x += (this.rosto.x + hand.x - dock.x) * shown;
    dock.y += (this.rosto.y + hand.y - dock.y) * shown;
    if (ending > 0) {
      const { x, y, size } = this.finale();
      dock.x += (x + (this.compact ? 0.4 : 0.62) * size - dock.x) * walk;
      dock.y += (y - 0.2 * size - dock.y) * walk;
    }
    const visit = this.host(now, seconds);
    // Com a visita em cena ele solta a janela para o abraço, e depois ela volta.
    const hold = ending > 0 ? this.chest() : null;
    this.grip = approach(this.grip, visit ? 0 : 1, 6, seconds);
    if (hold) hold.scale *= Math.max(0.001, this.grip);
    // O cursor sobe para não ficar na frente dos dois.
    if (visit && this.compact) Object.assign(dock, { x: this.rosto.x, y: this.rosto.y + 1.5 });
    const leading = docked ? null : this.pointer;
    const stroll = docked ? this.stroll(now) : null;
    // Enquanto a janela cresce, ele paira um pouco acima de onde vai tocar.
    const first = docked && this.first ? this.pixel(this.first) : null;
    if (first) first.y += 0.3;
    // Entre o alto e a mão dele, a seta dá a volta por fora, para não passar na frente do rosto.
    if (docked && !this.compact && !ending && !visit)
      dock.x -= 0.9 * Math.min(1, Math.abs(at.y - dock.y) / 2);
    const goal = stroll ?? first ?? (docked ? dock : leading ? this.project(leading) : home);
    const [fromX, fromY] = [at.x, at.y];
    // Colado no ponteiro quando há um; sem ele, volta devagar para perto do boneco.
    const speed = stroll ? 90 : leading ? 38 : docked ? 9 : 3.5;
    at.x = approach(at.x, goal.x, speed, seconds);
    at.y = approach(at.y, goal.y, speed, seconds);
    const lean = (value: number) => Math.max(-1, Math.min(1, (value / (seconds || 1)) * 0.12));
    tilt[0] = approach(tilt[0], lean(at.x - fromX), 8, seconds);
    tilt[1] = approach(tilt[1], lean(fromY - at.y), 8, seconds);
    this.press = approach(this.press, 0, 9, seconds);
    this.joy = approach(this.joy, 0, 1.2, seconds);
    this.startle = approach(this.startle, 0, 2.4, seconds);
    this.cheer = approach(this.cheer, 0, 0.9, seconds);
    this.nod = Math.max(0, this.nod - seconds / 0.95);
    this.groove = approach(this.groove, 0, 0.55, seconds);

    const clapping = this.highFive(boneco, now, seconds);
    const since = (now - this.greeting) / 1000;
    const hello = smooth(0.1, 0.5, since) * (1 - smooth(2.1, 2.6, since));
    const laugh = smooth(0.2, 0.65, this.joy);
    const middle = { x: at.x + 0.3, y: at.y - 0.6 };
    const near = 1 - smooth(0.8, 3, Math.hypot(middle.x - this.rosto.x, middle.y - this.rosto.y));
    const cheer = smooth(0.2, 0.5, this.cheer);
    const startled = smooth(0.2, 0.8, this.startle);
    const nod = smooth(0.1, 0.5, this.nod);
    const area = this.area();
    const focus =
      !docked || stroll
        ? middle
        : this.products.arriving
          ? { x: this.rosto.x - (this.compact ? 2 : 0.4), y: this.rosto.y + (this.compact ? 0 : 4) }
          : this.path?.arriving || this.hobbies?.arriving
            ? { x: this.rosto.x - (this.compact ? 1.6 : 0.3), y: this.rosto.y - 1.6 }
            : this.pointer
              ? this.project(this.pointer)
              : ending > 0.4
                ? this.rosto
                : (area ?? middle);
    const gaze = lookAt(focus, this.rosto);
    if (visit) this.meet(visit, gaze);
    const reach = docked
      ? ([this.compact ? 0 : 0.75 * (1 - walk), 0] as [number, number])
      : reachFor(middle, { x: 0, y: this.rosto.y - 1 });
    // Com uma peça na mão de quem visita, ele mostra onde ela vai.
    if (this.pieces.holding) reach[0] = 1;
    const held =
      (!this.compact && (this.path?.pose(boneco) ?? this.hobbies?.pose(boneco))) || undefined;
    const sleepy = (now - this.yawned) / 1000;
    const yawn = visit ? yawnAt(0) : yawnAt(sleepy);
    const settling = boneco.update(
      {
        yaw: gaze.yaw * (1 - hello * 0.7) * (1 - cheer * 0.8),
        pitch: gaze.pitch * (1 - hello) * (1 - cheer),
        // No susto a boca abre num "oh" em vez de sorrir.
        smile:
          (1 - startled) *
          (1 - yawn.open) *
          Math.max(0.35, near, proud, hello, laugh, nod, smooth(0.04, 0.4, this.groove)),
        talk: Math.max(hello * Math.max(0, Math.sin(since * 13)) * 0.6, startled * 0.55),
        laugh: visit ? visit.moment.joy * 0.6 : laugh,
        grin: visit ? 0 : proud * 0.6,
        groove: smooth(0.04, 0.6, this.groove),
        surprise: Math.max(startled, hello * 0.4, visit?.moment.surprise ?? 0),
        wave: visit ? visit.moment.wave.him : hello,
        palm: raised(this.five) ? 1 : 0,
        tease: teasing(this.five) ? 1 : 0,
        cheer,
        nod: nodAt(this.nod) * 0.2 - yawn.lean * 0.2,
        reach: laugh > 0.1 ? [0, 0] : reach,
      },
      seconds,
      visit?.pose ??
        (hold && arms > 0
          ? this.carry(hold, arms * this.grip)
          : (held ?? (sleepy < YAWN ? this.sleep(boneco, yawn) : undefined))),
    );
    // Na batida ele é jogado para o lado, e a mão aparece inteira.
    const thrown = docked ? 0 : recoil((now - this.slapped) / 1000);
    this.cursor.group.position.copy(at);
    this.cursor.group.position.x += thrown * (this.compact ? 0.34 : 0.55);
    this.cursor.group.position.y += thrown * 0.12;
    this.cursor.group.rotation.z = -thrown * 0.35;
    // Na mão de quem visita ele encolhe, para não cobrir o rosto do boneco.
    const size = this.compact ? 0.36 : docked ? 0.4 : leading ? 0.46 : 0.72;
    this.size = approach(this.size, size, 6, seconds);
    this.cursor.group.scale.setScalar(this.size);
    // O cursor olha para o rosto do boneco.
    const toward = Math.atan2(this.rosto.y - middle.y, this.rosto.x - middle.x);
    this.cursor.update(
      [Math.cos(toward), Math.sin(toward)],
      tilt,
      // Na hora do beijo, o cursor fecha os olhos por educação.
      Math.min(blinkAt((now / 1000) % 3.7), 1 - (visit?.moment.kiss ?? 0)),
      this.press,
    );
    const shifting = this.pieces.update(
      leading && this.find(leading),
      leading && middle,
      this.compact,
      ending > 0 ? shrunk : this.progress,
      area,
      seconds,
      hold,
    );
    // A janela em HTML assume o lugar da 3D no mesmo retângulo.
    this.pieces.group.visible = this.progress < 0.995 || ending > 0.005;
    this.renderer.render(this.scene, this.camera);
    const travelling = Math.hypot(at.x - goal.x, at.y - goal.y) > 0.004;
    return (
      settling ||
      shifting ||
      travelling ||
      clapping ||
      dressing ||
      playing ||
      presenting ||
      this.grip < 0.998 ||
      this.tour !== null ||
      visit !== null ||
      since < 2.8 ||
      sleepy < YAWN ||
      this.joy + this.cheer + this.nod + this.startle > 0.01 ||
      this.groove > 0.04
    );
  }
}

async function loadTexture(url: string): Promise<Texture> {
  const loaded = await new TextureLoader().loadAsync(url);
  loaded.flipY = false;
  loaded.anisotropy = 8;
  return loaded;
}
