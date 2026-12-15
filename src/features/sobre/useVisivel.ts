import { useEffect, type RefObject } from 'react';

/** Avisa quando o elemento entra e sai da tela. */
export function useVisivel(
  ref: RefObject<HTMLElement | null>,
  onChange: (visible: boolean) => void,
  ratio = 0.45,
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => onChange(entries.at(-1)?.isIntersecting ?? false),
      { threshold: ratio },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, onChange, ratio]);
}
