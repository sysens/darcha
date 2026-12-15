'use client';
import { Select as Base } from '@animate-ui/react/primitives/base-ui/select';
import { Check, ChevronDown } from 'lucide-react';
import { Children, type ComponentProps, type ReactElement, type ReactNode } from 'react';

export type PickerProps = {
  /** Ro'yxat oddiy `<option>`lar bilan beriladi. */
  children: ReactNode;
  value?: string | number; defaultValue?: string | number; onChange?: (e: { target: { value: string } }) => void;
  name?: string; id?: string; required?: boolean; disabled?: boolean; className?: string;
  'aria-label'?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string;
  /** Tugmada tanlangan nom o'rniga chiqadigan ko'rinish. */
  face?: ReactNode;
};
const text = (v?: string | number) => (v === undefined ? undefined : String(v));

/** Tanlov ro'yxati. Qiymat formaga `name` bilan ketadi, `onChange` brauzernikidek `e.target.value` beradi. */
export function Picker({ children, value, defaultValue, onChange, name, required, disabled, className, face, ...aria }: PickerProps) {
  const items = (Children.toArray(children) as ReactElement<ComponentProps<'option'>>[]).map(({ props }) => ({ value: String(props.value ?? ''), label: props.children }));
  return (
    <Base.Root items={items} modal={false} {...{ name, required, disabled }} value={text(value)} defaultValue={text(defaultValue)} onValueChange={(v) => onChange?.({ target: { value: v ?? '' } })}>
      <Base.Trigger className={className} {...aria}>
        {face ?? <><Base.Value className="min-w-0 flex-1 truncate text-left" /><Base.Icon className="ml-auto shrink-0 text-ink-3"><ChevronDown size={18} strokeWidth={1.75} aria-hidden /></Base.Icon></>}
      </Base.Trigger>
      <Base.Portal>
        <Base.Positioner alignItemWithTrigger={false} align="start" sideOffset={6} collisionPadding={8} className="z-60">
          <Base.Popup className="max-h-[min(var(--available-height),22rem)] min-w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain rounded-frame border bg-surface p-1.5 font-sans text-base text-ink shadow-float outline-none">
            <Base.List>
              {items.map((x) => (
                <Base.Item key={x.value} value={x.value} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-control px-3 py-2 outline-none select-none data-highlighted:bg-soft">
                  <Base.ItemText className="flex-1">{x.label}</Base.ItemText>
                  <Base.ItemIndicator className="shrink-0 text-anor-ink"><Check size={18} strokeWidth={2} aria-hidden /></Base.ItemIndicator>
                </Base.Item>
              ))}
            </Base.List>
          </Base.Popup>
        </Base.Positioner>
      </Base.Portal>
    </Base.Root>
  );
}
