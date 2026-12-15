'use client';
import { Slider as Base } from '@animate-ui/react/primitives/base-ui/slider';

/** `text` — ekran o'quvchi aytadigan qiymat ("15 yil"). Maydonga oraliqdan tashqari son yozilsa, tutqich chetda turadi. */
export function Slider({ label, text, value, min, max, step, onChange }: { label: string; text: string; value: number; min: number; max: number; step: number; onChange: (n: number) => void }) {
  return (
    <Base.Root value={Math.min(max, Math.max(min, value))} {...{ min, max, step }} onValueChange={(v) => onChange(v as number)}>
      <Base.Control className="flex h-11 w-full cursor-pointer touch-none items-center px-2.5 select-none">
        <Base.Track className="h-1.5 w-full rounded-full bg-line-strong">
          <Base.Indicator className="rounded-full bg-anor" />
          <Base.Thumb aria-label={label} getAriaValueText={() => text} className="size-5 rounded-full bg-anor shadow-float has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-anor-ink" />
        </Base.Track>
      </Base.Control>
    </Base.Root>
  );
}
