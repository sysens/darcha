'use client';
import { ChevronDown, CircleAlert } from 'lucide-react';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { common } from '@/i18n/common';
import { useLocale } from '../link';

export const inputClass = 'h-11 w-full rounded-control border border-line-strong bg-surface px-3 text-ink placeholder:text-ink-3 transition-colors duration-150 hover:border-ink-3 focus:border-anor-ink focus:outline-2 focus:outline-offset-0 focus:outline-anor-ink aria-invalid:border-err disabled:opacity-50';

type FieldProps = { label: ReactNode; hint?: ReactNode; error?: string; optional?: string; className?: string };
/** Yorliq + maydon + xato. `error` — API qaytargan kod ("required", "phone"…) yoki tayyor matn. */
function Wrap({ id, label, hint, error, optional, className = '', children }: FieldProps & { id: string; children: ReactNode }) {
  const t = common[useLocale()].field as Record<string, string>;
  return (
    <div className={`grid content-start gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-sm font-medium text-ink-2">{label}{optional && <span className="font-normal text-ink-3"> ({optional})</span>}</label>
      {children}
      {error ? <p id={`${id}-msg`} className="flex items-center gap-1.5 text-sm text-err"><CircleAlert size={16} strokeWidth={1.75} aria-hidden />{t[error] ?? (/^[a-z_]+$|^Invalid/.test(error) ? t.invalid : error)}</p>
        : hint ? <p id={`${id}-msg`} className="text-sm text-ink-3">{hint}</p> : null}
    </div>
  );
}
const aria = (id: string, p: FieldProps) => ({ id, 'aria-invalid': !!p.error || undefined, 'aria-describedby': p.error || p.hint ? `${id}-msg` : undefined });

export function Input({ label, hint, error, optional, className, suffix, ...p }: Omit<ComponentProps<'input'>, 'className'> & FieldProps & { suffix?: string }) {
  const auto = useId(), id = p.id ?? auto;
  return (
    <Wrap {...{ id, label, hint, error, optional, className }}>
      <div className="relative">
        <input className={`${inputClass} ${suffix ? 'pr-14' : ''}`} {...p} {...aria(id, { label, hint, error })} />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm text-ink-3">{suffix}</span>}
      </div>
    </Wrap>
  );
}
export function Textarea({ label, hint, error, optional, className, ...p }: Omit<ComponentProps<'textarea'>, 'className'> & FieldProps) {
  const auto = useId(), id = p.id ?? auto;
  return <Wrap {...{ id, label, hint, error, optional, className }}><textarea rows={4} className={`${inputClass} h-auto min-h-28 py-2.5`} {...p} {...aria(id, { label, hint, error })} /></Wrap>;
}
export function Select({ label, hint, error, optional, className, children, ...p }: Omit<ComponentProps<'select'>, 'className'> & FieldProps) {
  const auto = useId(), id = p.id ?? auto;
  return (
    <Wrap {...{ id, label, hint, error, optional, className }}>
      <div className="relative">
        <select className={`${inputClass} appearance-none pr-10`} {...p} {...aria(id, { label, hint, error })}>{children}</select>
        <ChevronDown size={18} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute right-3 top-3.5 text-ink-3" />
      </div>
    </Wrap>
  );
}
export function Checkbox({ label, className = '', ...p }: Omit<ComponentProps<'input'>, 'type' | 'className'> & { label: ReactNode; className?: string }) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-3 ${className}`}>
      <input type="checkbox" className="size-5 shrink-0 rounded accent-(--anor)" {...p} /><span>{label}</span>
    </label>
  );
}
/** Bir nechta variantdan bittasi (radio). 2–6 variant uchun. */
export function Choice<T extends string>({ legend, name, value, options, onChange, hideLegend, className = '' }: {
  legend: string; name: string; value: T | undefined; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; hideLegend?: boolean; className?: string;
}) {
  return (
    <fieldset className={`min-w-0 ${className}`}>
      <legend className={hideLegend ? 'sr-only' : 'mb-1.5 text-sm font-medium text-ink-2'}>{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer rounded-control border border-line-strong bg-surface px-3.5 py-2 transition-colors duration-150 hover:bg-sunken has-checked:border-anor has-checked:bg-anor has-checked:text-on-anor has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-anor-ink">
            <input type="radio" name={name} className="sr-only" checked={value === o.value} onChange={() => onChange(o.value)} />{o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
