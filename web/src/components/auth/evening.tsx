// Kechki fasad: hamma derazalar tinch, bittasi ochiq — logotipdagi ikki tavaqali darcha. Faqat bezak.
const W = 64, H = 78, COLS = [38, 138, 238, 338], ROWS = [26, 136, 246, 356, 466];
const LIT = new Set(['0-2', '1-0', '3-3', '4-1']), OPEN = '2-1';

function Win({ x, y, kind }: { x: number; y: number; kind: 'off' | 'lit' | 'open' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={W} height={H} rx="3" className={kind === 'off' ? 'fill-window-off' : kind === 'lit' ? 'fill-lit' : 'fill-lit-strong'} />
      {kind === 'open' ? (
        <>
          <path d="M22 78V62h20v16z" className="fill-facade" /><path d="M32 62c-9-5-12-15-10-24 6 3 9 9 10 16 0-10 4-18 11-21 1 12-3 22-11 29z" className="fill-facade" />
          <path d="M0-3-17-13v104L0 81zM64-3l17-10v104L64 81z" className="fill-anor" />
        </>
      ) : <path d="M31 0h2v78h-2zM0 24h64v2H0z" className="fill-facade-deep" />}
      <rect x="-5" y={H + 3} width={W + 10} height="4" rx="1" className="fill-facade" />
    </g>
  );
}
export const Evening = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 440 640" preserveAspectRatio="xMidYMax slice" aria-hidden className={`bg-facade-deep ${className}`}>
    {ROWS.map((y, r) => COLS.map((x, c) => <Win key={`${r}-${c}`} x={x} y={y} kind={`${r}-${c}` === OPEN ? 'open' : LIT.has(`${r}-${c}`) ? 'lit' : 'off'} />))}
    <path d="M188 640v-62h30v62zM222 640v-62h30v62z" className="fill-lit-strong" /><path d="M0 632h184v8H0zM256 632h184v8H256z" className="fill-facade" />
  </svg>
);
