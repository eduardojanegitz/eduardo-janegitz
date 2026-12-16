/** Alto-falante: com ondas quando o som está ligado, cortado quando está desligado. */
export function AltoFalante({ on }: { on: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      fill="none"
      stroke="currentcolor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 9.5v5h3.2L12 18.5v-13L7.2 9.5z" fill="currentcolor" />
      <path
        d={on ? 'M15.5 9.2q2.2 2.8 0 5.6M18.6 6.6q4.2 5.4 0 10.8' : 'M16 9.6l5 4.8M21 9.6l-5 4.8'}
      />
    </svg>
  );
}
