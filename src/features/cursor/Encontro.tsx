'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { projects } from '@/content/projects';
import type { Textos } from '@/content/pt';
import { detectTier } from '@/lib/capability';
import { glideTo, glideToEdge, holdScroll, stopAt } from '@/motion/SmoothScroll';
import { HOLD, LENGTH, listen } from '@/scene/boneco/abraco';
import { signs } from '@/scene/boneco/despedida';
import type { EncontroStage, Reacao } from '@/scene/boneco/EncontroStage';
import { READABLE } from '@/scene/boneco/passeio';
import { Assinatura } from '@/ui/Assinatura';
import { Contatos } from '@/ui/Contatos';
import { Monogram } from '@/ui/Monogram';
import { Janela } from './Janela';
import styles from './Encontro.module.css';

/** Quanto um projeto fica na tela antes de mudar a cor do site: quem rola rápido não vê piscar. */
const SETTLE_MS = 140;

/** Sem a cena, o boneco é uma imagem da tela inteira, com ele no meio. */
function onPortrait({ target, clientX, clientY }: globalThis.PointerEvent): boolean {
  const picture = (target as Element).closest('section')?.querySelector('picture img');
  if (!picture?.matches('[data-retrato]')) return false;
  const { left, top, width, height } = picture.getBoundingClientRect();
  const [x, y] = [(clientX - left) / width, (clientY - top) / height];
  return Math.abs(x - 0.5) < 0.3 && y > 0.25;
}

/**
 * A abertura e o que vem depois dela. Uma cena só acompanha a página inteira:
 * a janela 3D cresce com a rolagem até dar lugar à janela em HTML.
 */
export function Encontro({ t }: { t: Textos }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<EncontroStage | null>(null);
  const [immersive, setImmersive] = useState(false);
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(false);
  const [inside, setInside] = useState(false);
  const [current, setCurrent] = useState('');
  const [project, setProject] = useState('');
  const [leaving, setLeaving] = useState(false);
  const [signed, setSigned] = useState(false);
  const [visit, setVisit] = useState<'cena' | 'foto' | null>(null);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface || detectTier() !== 'completo') return;
    let cancelled = false;
    // A altura da página é decidida logo, para a rolagem não pular quando a cena chegar.
    const frame = requestAnimationFrame(() => setImmersive(true));
    void (async () => {
      try {
        const scene = await import('@/scene/boneco/EncontroStage');
        if (cancelled) return;
        const created = new scene.EncontroStage(surface, {
          onComplete: setComplete,
          onEnter: glideTo,
        });
        stage.current = created;
        await created.start();
        if (cancelled) return;
        setReady(true);
        if (window.scrollY < 40) created.greet();
      } catch {
        // Sem a cena, a página continua inteira em HTML.
        stage.current?.dispose();
        stage.current = null;
        setImmersive(false);
      }
    })();
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      stage.current?.dispose();
      stage.current = null;
    };
  }, []);

  // Rolagem: quanto da abertura já passou e em que parte da janela a pessoa está.
  useEffect(() => {
    const element = root.current;
    const frame = element?.querySelector<HTMLElement>('[data-moldura]');
    const page = element?.querySelector<HTMLElement>('[data-janela]');
    const end = element?.querySelector<HTMLElement>('[data-fim]');
    if (!element || !frame || !page || !end) return;
    const html = document.documentElement;
    const layers = element.querySelectorAll<HTMLElement>('[data-avanco]');
    // Onde a janela começa. No celular a barra do navegador muda a altura da tela, mas não isto.
    const start = () => page.offsetTop;
    let timer = 0;
    let shown = '';
    const parts = [...element.querySelectorAll<HTMLElement>('[data-parte]')];
    const works = [...element.querySelectorAll<HTMLElement>('[data-projeto]')];
    let settling = 0;
    let passing = '';
    let entered = window.scrollY >= start() * 0.995;
    const stops = () =>
      [...element.querySelectorAll<HTMLElement>('[data-toque]')]
        .sort((a, b) => Number(a.dataset.toque) - Number(b.dataset.toque))
        .map((piece) => {
          const { left, top, width, height } = piece.getBoundingClientRect();
          return { x: left + width * 0.6, y: top + height * 0.42 };
        });
    const update = () => {
      const height = window.innerHeight;
      const progress = immersive ? Math.min(1, Math.max(0, window.scrollY / start())) : 1;
      // Só nas camadas da abertura: no elemento de fora, a página toda seria recalculada.
      const advance = progress.toFixed(4);
      if (advance !== shown) layers.forEach((layer) => layer.style.setProperty('--p', advance));
      shown = advance;
      setInside(progress > 0.995);
      // Depois do contato, a janela encolhe de volta para as mãos do boneco.
      const rest = Math.max(1, end.offsetHeight - height);
      const ending = immersive
        ? Math.min(1, Math.max(0, (window.scrollY - end.offsetTop) / rest))
        : 0;
      setLeaving(ending > 0.005);
      setSigned((before) => signs(ending, before));
      const middle = parts.find((part) => part.getBoundingClientRect().bottom > height * 0.5);
      const part = progress > 0.995 ? (middle?.dataset.parte ?? '') : '';
      setCurrent(part);
      const work = works.find((item) => item.getBoundingClientRect().bottom > height * 0.5);
      const slug = part === 'projetos' ? (work?.dataset.projeto ?? '') : '';
      if (slug !== passing) {
        passing = slug;
        window.clearTimeout(settling);
        settling = window.setTimeout(() => setProject(slug), SETTLE_MS);
      }
      const { left, width, height: tall } = frame.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(frame).top) || 0;
      // A primeira peça, no lugar em que ela vai estar quando a janela chegar.
      const first = { x: left + width * 0.585, y: top + tall * 0.282 };
      stage.current?.travel(progress, { left, top, width, height: tall }, part, first, ending);
      const within = progress > 0.995;
      if (within && !entered && part === 'inicio') {
        stage.current?.visit(stops);
        holdScroll(READABLE * 1000);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => html.removeAttribute('data-chegada'), READABLE * 1000);
      } else if (!within || part !== 'inicio') {
        window.clearTimeout(timer);
        html.toggleAttribute('data-chegada', immersive && !within);
      }
      entered = within;
    };
    update();
    if (immersive) stopAt(start);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      stopAt(null);
      window.clearTimeout(timer);
      window.clearTimeout(settling);
      html.removeAttribute('data-chegada');
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [immersive, ready]);

  // Cada projeto pinta o site com a cor dele, e o boneco reage uma vez.
  useEffect(() => {
    const shown = projects.find(({ slug }) => slug === project);
    if (!shown) return;
    const { style } = document.documentElement;
    const bar = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    const before = bar?.content;
    style.setProperty('--fundo', shown.around.color);
    style.setProperty('--base-janela', shown.around.edge);
    if (bar) bar.content = shown.around.color;
    stage.current?.react(shown.reaction, true);
    return () => {
      style.removeProperty('--fundo');
      style.removeProperty('--base-janela');
      if (bar && before) bar.content = before;
    };
  }, [project]);

  // Com uma peça na mão, o dedo arrasta a peça e não a página.
  useEffect(() => {
    const surface = root.current;
    const hold = (event: TouchEvent) => {
      if (stage.current?.holding && event.cancelable) event.preventDefault();
    };
    surface?.addEventListener('touchstart', hold, { passive: false });
    surface?.addEventListener('touchmove', hold, { passive: false });
    return () => {
      surface?.removeEventListener('touchstart', hold);
      surface?.removeEventListener('touchmove', hold);
    };
  }, []);

  // O segredo: a palavra digitada em qualquer lugar, ou o dedo parado no boneco.
  useEffect(() => {
    let typed = '';
    let timer = 0;
    const show = (how: 'cena' | 'foto') => {
      setVisit(how);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisit(null), how === 'cena' ? LENGTH * 1000 : 6000);
    };
    const welcome = async () => {
      // Sem a cena, ou com movimento reduzido, a visita vem numa imagem parada.
      if (!stage.current) return show('foto');
      try {
        if (await stage.current.call()) show('cena');
      } catch {
        show('foto');
      }
    };
    const hear = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      const heard = listen(typed, event.key);
      typed = heard.typed;
      if (typed.endsWith('am')) void stage.current?.prepare().catch(() => undefined);
      if (heard.found) void welcome();
    };

    let finger: { x: number; y: number } | null = null;
    let called = false;
    let early = 0;
    let late = 0;
    const letGo = () => {
      finger = null;
      window.clearTimeout(early);
      window.clearTimeout(late);
    };
    const lift = () => {
      letGo();
      // Só o clique deste toque é ignorado; o próximo, até pelo teclado, vale.
      window.setTimeout(() => (called = false), 400);
    };
    const press = (event: globalThis.PointerEvent) => {
      letGo();
      called = false;
      if (event.pointerType === 'mouse' || !event.isPrimary) return;
      const box = canvas.current?.getBoundingClientRect();
      if (!box) return;
      const him = stage.current
        ? stage.current.touches({
            x: ((event.clientX - box.left) / box.width) * 2 - 1,
            y: 1 - ((event.clientY - box.top) / box.height) * 2,
          })
        : onPortrait(event);
      if (!him) return;
      finger = { x: event.clientX, y: event.clientY };
      early = window.setTimeout(
        () => void stage.current?.prepare().catch(() => undefined),
        HOLD * 200,
      );
      late = window.setTimeout(() => {
        letGo();
        // Com uma peça da montagem na mão, o dedo parado é outra coisa.
        if (stage.current?.holding) return;
        called = true;
        void welcome();
      }, HOLD * 1000);
    };
    const drift = ({ clientX, clientY }: globalThis.PointerEvent) => {
      if (finger && Math.hypot(clientX - finger.x, clientY - finger.y) > 24) letGo();
    };
    // Segurar não abre o menu do aparelho, e soltar depois não aciona o link de baixo.
    const hush = (event: Event) => {
      if (called || (finger && event.type === 'contextmenu')) event.preventDefault();
    };
    const surface = root.current;
    window.addEventListener('keydown', hear);
    surface?.addEventListener('pointerdown', press);
    surface?.addEventListener('pointermove', drift);
    surface?.addEventListener('pointerup', lift);
    surface?.addEventListener('pointercancel', lift);
    surface?.addEventListener('contextmenu', hush);
    surface?.addEventListener('click', hush, true);
    return () => {
      letGo();
      window.clearTimeout(timer);
      window.removeEventListener('keydown', hear);
      surface?.removeEventListener('pointerdown', press);
      surface?.removeEventListener('pointermove', drift);
      surface?.removeEventListener('pointerup', lift);
      surface?.removeEventListener('pointercancel', lift);
      surface?.removeEventListener('contextmenu', hush);
      surface?.removeEventListener('click', hush, true);
    };
  }, []);

  const react = useCallback((reaction: Reacao) => stage.current?.react(reaction), []);

  const follow = (event: PointerEvent) => {
    const box = canvas.current?.getBoundingClientRect();
    if (!box) return;
    stage.current?.move(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
  };

  return (
    <div
      ref={root}
      className={styles.site}
      data-imersivo={immersive}
      data-pronto={ready}
      data-dentro={inside}
      data-saindo={leaving}
      onPointerMove={follow}
      onPointerDown={(event) => {
        follow(event);
        stage.current?.click();
        if (stage.current?.holding) event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={() => stage.current?.release()}
      onPointerCancel={() => stage.current?.release(true)}
      onPointerLeave={() => stage.current?.leave()}
    >
      {/* Por cima de tudo, para o cursor 3D passar também sobre o botão. */}
      <div className={styles.camada} data-avanco aria-hidden="true">
        <canvas ref={canvas} />
      </div>
      <section
        className={styles.palco}
        data-avanco
        data-pronto={ready}
        aria-label={t.opening.label}
        inert={immersive && inside}
      >
        <div className={styles.tela}>
          <header className={styles.topo}>
            <Monogram className={styles.monograma} />
            <a href={t.other.home} hrefLang={t.other.lang} lang={t.other.lang}>
              {t.other.name}
            </a>
            <p>
              {t.opening.role[0]}
              <br /> {t.opening.role[1]}
            </p>
          </header>
          <h1 className={styles.nome}>
            <span className={styles.lido}>Eduardo Janegitz</span>
            <Assinatura />
          </h1>
          <picture className={styles.reserva}>
            <source
              media="(max-aspect-ratio: 4/5), (max-width: 840px) and (min-height: 500px)"
              srcSet="/media/boneco-celular.webp"
            />
            <img
              data-retrato
              src="/media/boneco.webp"
              alt={t.opening.picture}
              fetchPriority="high"
            />
          </picture>
          <div className={styles.jogo} hidden={!ready}>
            <p role="status">{complete ? t.opening.done : t.opening.build}</p>
            <button
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => (complete ? glideTo('janela') : stage.current?.step())}
            >
              {complete ? t.opening.enter : t.opening.place}
            </button>
          </div>
        </div>
      </section>
      <p className={styles.lido} aria-live="polite">
        {visit && t.secret}
      </p>
      {visit === 'foto' && (
        <picture>
          <img className={styles.visita} src="/media/amor.webp" alt="" />
        </picture>
      )}
      <Janela t={t} current={current} onReact={react} />
      <section
        className={styles.fim}
        data-fim
        data-assinado={signed}
        aria-label={t.end.label}
        // Quem chega pelo teclado ainda não rolou até aqui.
        onFocus={() => immersive && !signed && glideToEdge('fim')}
      >
        <div className={styles.tela}>
          <div className={styles.nome}>{(!immersive || signed) && <Assinatura />}</div>
          {!immersive && (
            <picture className={styles.reserva}>
              <source
                media="(max-aspect-ratio: 4/5), (max-width: 840px) and (min-height: 500px)"
                srcSet="/media/fim-celular.webp"
              />
              <img src="/media/fim.webp" alt={t.end.picture} loading="lazy" />
            </picture>
          )}
          <div className={styles.despedida}>
            <Contatos email={t.contact.email} />
            <button type="button" onClick={() => glideToEdge('comeco')}>
              {t.end.back}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
