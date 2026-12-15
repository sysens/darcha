'use client';
import { Checkbox as BaseCheckbox } from '@animate-ui/react/primitives/base-ui/checkbox';
import { Radio } from '@animate-ui/react/primitives/base-ui/radio';
import { RadioGroup } from '@animate-ui/react/primitives/base-ui/radio-group';
import { Check, CircleAlert } from 'lucide-react';
import { type ComponentProps, type ReactNode, useId } from 'react';
import { common } from '@/i18n/common';
import { useLocale } from '../link';
import { Picker, type PickerProps } from './select';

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
export function Select({ label, hint, error, optional, className, ...p }: Omit<PickerProps, 'className' | 'face'> & FieldProps) {
  const auto = useId(), id = p.id ?? auto;
  return <Wrap {...{ id, label, hint, error, optional, className }}><Picker {...p} {...aria(id, { label, hint, error })} className={`${inputClass} flex items-center gap-2`} /></Wrap>;
}
type CheckboxProps = Omit<BaseCheckbox.Root.Props, 'onChange' | 'onCheckedChange' | 'className' | 'children'> & { label: ReactNode; onChange?: (e: { target: { checked: boolean } }) => void; className?: string };
export function Checkbox({ label, className = '', onChange, ...p }: CheckboxProps) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center gap-3 ${className}`}>
      <BaseCheckbox.Root {...p} onCheckedChange={(checked) => onChange?.({ target: { checked } })} className="grid size-5 shrink-0 place-items-center rounded-badge border border-line-strong bg-surface text-on-anor transition-colors duration-150 aria-invalid:border-err data-checked:border-anor data-checked:bg-anor">
        <BaseCheckbox.Indicator><Check size={14} strokeWidth={3} aria-hidden /></BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
      <span>{label}</span>
    </label>
  );
}
export const chipClass = 'grid min-h-11 cursor-pointer place-items-center rounded-control border border-line-strong bg-surface transition-colors duration-150 select-none hover:bg-soft';
/** Bir nechta variantdan bittasi (radio). 2–6 variant uchun. */
export function Choice<T extends string>({ legend, name, value, options, onChange, hideLegend, className = '' }: {
  legend: string; name: string; value: T | undefined; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; hideLegend?: boolean; className?: string;
}) {
  const id = useId();
  return (
    <div className={`min-w-0 ${className}`}>
      <p id={id} className={hideLegend ? 'sr-only' : 'mb-1.5 text-sm font-medium text-ink-2'}>{legend}</p>
      <RadioGroup aria-labelledby={id} name={name} value={value ?? null} onValueChange={(v) => onChange(v as T)} className="flex flex-wrap gap-1.5">
        {options.map((o) => <Radio.Root key={o.value} value={o.value} className={`${chipClass} px-3.5 data-checked:border-anor data-checked:bg-anor data-checked:text-on-anor`}>{o.label}</Radio.Root>)}
      </RadioGroup>
    </div>
  );
}
