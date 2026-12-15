'use client';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { Markdown } from '../markdown';
import { buttonClass } from '../ui/button';
import { inputClass } from '../ui/field';
import { Empty } from '../ui/misc';
import { Fold } from './fold';

export interface HelpGroup { title: string; items: { q: string; a: string }[] }
const plain = (s: string) => s.toLowerCase().replace(/[‘’ʻʼ`]/g, "'").replace(/ё/g, 'е');

/** `counts[n]` — n ta javob topilgandagi tayyor matn (server komponentidan funksiya uzatib bo'lmaydi). */
export function HelpSearch({ groups, label, counts, none, noneHint, toForm }: { groups: HelpGroup[]; label: string; counts: string[]; none: string; noneHint: string; toForm: string }) {
  const [query, setQuery] = useState('');
  const words = plain(query).split(/\s+/).filter(Boolean);
  const shown = groups.map((g) => ({ ...g, items: g.items.filter((x) => { const text = plain(`${x.q} ${x.a}`); return words.every((w) => text.includes(w)); }) })).filter((g) => g.items.length);
  const total = shown.reduce((n, g) => n + g.items.length, 0);
  return (
    <>
      <div className="relative max-w-xl">
        <Search size={20} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute left-3.5 top-3 text-ink-3" />
        <input type="search" aria-label={label} placeholder={label} value={query} onChange={(e) => setQuery(e.target.value)} className={`${inputClass} pl-11`} />
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm text-ink-3">{words.length > 0 && total > 0 && counts[total]}</p>
      {total === 0 && <div className="mt-4"><Empty title={none} hint={noneHint}><a href="#contact" className={buttonClass({ kind: 'outline' })}>{toForm}</a></Empty></div>}
      <div className="mt-6 grid gap-12">
        {shown.map((g) => (
          <section key={g.title} className="grid gap-x-16 gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <h2 className="text-2xl">{g.title}</h2>
            <div className="border-t">{g.items.map((x) => <Fold key={x.q} title={x.q} open={words.length > 0 && total <= 3}><Markdown source={x.a} /></Fold>)}</div>
          </section>
        ))}
      </div>
    </>
  );
}
