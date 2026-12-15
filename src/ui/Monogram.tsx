import { marca } from './marca';

const { viewBox, e, j, corte } = marca.logo;

/** E e J à mão: o fim do E passa por cima do J, que abre espaço para ele. */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={viewBox} aria-hidden="true">
      <mask id="marca-corte" maskUnits="userSpaceOnUse" x="-50" y="-50" width="400" height="400">
        <path d="M-50-50H350V350H-50Z" fill="#fff" />
        <path d={corte} fill="none" stroke="#000" strokeWidth="33" />
      </mask>
      <g fill="none" stroke="currentColor" strokeWidth="18" strokeLinecap="round">
        <path d={j} mask="url(#marca-corte)" />
        <path d={e} />
      </g>
    </svg>
  );
}
