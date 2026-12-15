import { Button as Base } from '@animate-ui/react/primitives/buttons/button';
import type { HTMLMotionProps } from 'motion/react';
import type { ComponentProps, ReactNode } from 'react';
import { Link } from '../link';

const base = 'inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none aria-busy:pointer-events-none';
const kinds = {
  primary: 'bg-anor text-on-anor hover:bg-anor-hover',
  secondary: 'bg-soft text-ink hover:bg-soft-strong',
  outline: 'border border-line-strong text-ink hover:bg-soft',
  ghost: 'text-ink-2 hover:bg-soft hover:text-ink',
  danger: 'bg-err-soft text-err hover:bg-err hover:text-surface',
  lit: 'bg-lit text-on-lit hover:bg-lit-strong',
} as const;
const sizes = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4', lg: 'h-13 px-6 text-lg' } as const;
type Look = { kind?: keyof typeof kinds; size?: keyof typeof sizes; className?: string };
export const buttonClass = ({ kind = 'primary', size = 'md', className = '' }: Look = {}) => `${base} ${kinds[kind]} ${sizes[size]} ${className}`;

/** `busy` paytida tugma o'chirilmaydi (fokus yo'qolmasin), lekin bosish ham, Enter bilan formani yuborish ham to'xtatiladi. */
export function Button({ kind, size, className, busy, type = 'button', onClick, ...p }: HTMLMotionProps<'button'> & Look & { busy?: boolean }) {
  return (
    <Base type={type} aria-busy={busy || undefined} className={`${buttonClass({ kind, size, className })} ${busy ? 'opacity-60' : ''}`}
      onClick={busy ? (e) => e.preventDefault() : onClick} {...p} />
  );
}
export function ButtonLink({ kind, size, className, ...p }: ComponentProps<typeof Link> & Look) {
  return <Link className={buttonClass({ kind, size, className })} {...p} />;
}
/** Faqat ikonkali tugma. `label` ekran o'quvchi uchun majburiy. */
export function IconButton({ label, className = '', children, type = 'button', ...p }: HTMLMotionProps<'button'> & { label: string; children: ReactNode }) {
  return <Base type={type} aria-label={label} title={label} className={`grid size-11 shrink-0 place-items-center rounded-control text-ink-2 transition-colors duration-150 hover:bg-soft hover:text-ink disabled:opacity-50 ${className}`} {...p}>{children}</Base>;
}
