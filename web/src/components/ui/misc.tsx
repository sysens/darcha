import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import type { ReactNode } from 'react';
import { common } from '@/i18n/common';
import type { Locale } from '@/i18n';
import { thumb } from '@/lib/api';
import { Link } from '../link';
import { buttonClass } from './button';

const tones = { neutral: 'bg-sunken text-ink-2', lit: 'bg-lit text-on-lit', ok: 'bg-ok-soft text-ok-ink', err: 'bg-err-soft text-err', anor: 'bg-anor-soft text-anor-ink' } as const;
export type Tone = keyof typeof tones;
export const Badge = ({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) => (
  <span className={`inline-flex items-center gap-1 rounded-badge px-2 py-0.5 text-sm font-medium whitespace-nowrap ${tones[tone]}`}>{children}</span>
);

/** Radius berilmasa — oyna (3px); `rounded-frame` va boshqalar ustidan yozilmaydi. */
export const Skeleton = ({ className = '' }: { className?: string }) => <div aria-hidden className={`animate-pulse bg-line ${/\brounded-/.test(className) ? '' : 'rounded-pane'} ${className}`} />;

/** Bo'sh holat: nima uchun bo'sh va keyingi qadam. `page` — sahifada boshqa sarlavha yo'q (404, xato), matn h1 bo'ladi. */
export const Empty = ({ title, hint, page, children }: { title: string; hint?: string; page?: boolean; children?: ReactNode }) => (
  <div className="grid justify-items-start gap-3 rounded-frame bg-sunken p-6 md:p-10">
    <ClosedWindow />{page ? <h1 className="text-xl">{title}</h1> : <p className="font-display text-xl font-semibold">{title}</p>}
    {hint && <p className="max-w-prose text-ink-2">{hint}</p>}{children && <div className="mt-2 flex flex-wrap gap-3">{children}</div>}
  </div>
);
const ClosedWindow = () => (
  <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden className="text-line-strong" fill="none" stroke="currentColor" strokeWidth="2"><rect x="7" y="5" width="34" height="38" rx="2" /><path d="M24 5v38M7 20h34M3 43h42" /></svg>
);

export const Avatar = ({ src, name, size = 44 }: { src: string | null; name: string | null; size?: number }) => src
  ? <img src={thumb(src)} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" style={{ width: size, height: size }} />
  : <span aria-hidden className="grid shrink-0 place-items-center rounded-full bg-anor-soft font-display font-semibold text-anor-ink" style={{ width: size, height: size, fontSize: size * 0.42 }}>{(name ?? '?').trim().charAt(0).toUpperCase()}</span>;

export const Rating = ({ value, count }: { value: number | null; count?: number }) => value == null ? null : (
  <span className="inline-flex items-center gap-1 font-medium"><Star size={16} strokeWidth={1.75} aria-hidden className="fill-lit-strong text-lit-strong" />{value.toFixed(1)}{count !== undefined && <span className="font-normal text-ink-3">({count})</span>}</span>
);

/** Server sahifalari uchun. `to(n)` — n-sahifa manzili (til prefiksisiz). */
export function Pagination({ page, limit, total, to, locale }: { page: number; limit: number; total: number; to: (n: number) => string; locale: Locale }) {
  const pages = Math.ceil(total / limit), t = common[locale].page;
  if (pages < 2) return null;
  const around = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const side = (n: number, label: string, icon: ReactNode) => n >= 1 && n <= pages && <Link href={to(n)} aria-label={label} className={buttonClass({ kind: 'ghost', className: 'w-11 px-0' })}>{icon}</Link>;
  return (
    <nav aria-label={t.label} className="flex items-center justify-center gap-1 py-8">
      {side(page - 1, t.prev, <ChevronLeft size={20} strokeWidth={1.75} />)}
      {around.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - around[i - 1]! > 1 && <span aria-hidden className="px-1 text-ink-3">…</span>}
          <Link href={to(n)} aria-current={n === page ? 'page' : undefined} className={buttonClass({ kind: n === page ? 'primary' : 'ghost', className: 'min-w-11 px-2' })}>{n}</Link>
        </span>
      ))}
      {side(page + 1, t.next, <ChevronRight size={20} strokeWidth={1.75} />)}
    </nav>
  );
}

/** Kabinet, yordam va shunga o'xshash sahifalarning sarlavhasi. */
export const PageHead = ({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4"><div className="grid gap-2"><h1 className="text-3xl md:text-4xl">{title}</h1>{lead && <p className="max-w-prose text-ink-2">{lead}</p>}</div>{children}</header>
);
