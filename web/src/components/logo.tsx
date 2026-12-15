/** Ikki yoqqa ochilgan darcha: o'rtadagi yorug'lik va ikkita tavaqa. */
export const Mark = ({ size = 32 }: { size?: number }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
    <rect x="10" y="5" width="12" height="22" className="fill-lit-strong" />
    <path d="M3 3.5 12 8v16l-9 4.5zM29 3.5 20 8v16l9 4.5z" className="fill-anor" />
  </svg>
);
export const Logo = () => <span className="flex items-center gap-2 font-display text-[1.375rem] font-semibold tracking-tight text-ink"><Mark />Darcha</span>;
