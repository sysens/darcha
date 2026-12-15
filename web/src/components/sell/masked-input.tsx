'use client';
import type { ComponentProps } from 'react';
import { num } from '@/lib/format';
import { Input } from '../ui/field';
import { caretAt, phoneDigits, phoneMask, priceDigits } from './form';

type Props = Omit<ComponentProps<typeof Input>, 'value' | 'onChange'> & { value: string; onValue: (digits: string) => void };

/** Holatda faqat raqamlar turadi, ekranda ajratkichli ko'rinish. O'rtasidan tahrirlaganda kursor joyida qoladi. */
function Masked({ value, onValue, format, parse, ...p }: Props & { format: (digits: string) => string; parse: (raw: string, prev: string) => string }) {
  return (
    <Input {...p} value={format(value)} onChange={(e) => {
      const el = e.target, after = el.value.slice(el.selectionStart ?? el.value.length).replace(/\D/g, '').length;
      onValue(parse(el.value, value));
      requestAnimationFrame(() => { if (document.activeElement === el) { const at = caretAt(el.value, after); el.setSelectionRange(at, at); } });
    }} />
  );
}
export const PhoneInput = (p: Props) => <Masked type="tel" inputMode="tel" autoComplete="tel" format={phoneMask} parse={phoneDigits} {...p} />;
export const PriceInput = (p: Props) => <Masked inputMode="numeric" autoComplete="off" format={(d) => d && num(Number(d))} parse={priceDigits} {...p} />;
