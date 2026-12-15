'use client';
import { ChevronLeft, ChevronRight, CircleAlert, ImagePlus, Trash2 } from 'lucide-react';
import { type DragEvent, type SetStateAction, useRef, useState } from 'react';
import { common } from '@/i18n/common';
import { sell } from '@/i18n/sell';
import { api, ApiFail, thumb } from '@/lib/api';
import { useLocale } from '../link';
import { Button, buttonClass, IconButton } from '../ui/button';
import { Badge } from '../ui/misc';
import { move } from './form';

const MAX = 20, PARALLEL = 3, MAX_SIZE = 12_000_000;
const icon = { size: 20, strokeWidth: 1.75 } as const;

/** id — yuklangan surat uchun uning manzili, yangi fayl uchun brauzerdagi vaqtinchalik manzil (ko'rinishi ham shu). */
export interface Photo { id: string; state: 'done' | 'wait' | 'up' | 'fail'; url?: string; file?: File; why?: 'network' | 'size' | 'photo' | 'other' }
export const uploaded = (url: string): Photo => ({ id: url, url, state: 'done' });

export function PhotoUploader({ photos, onChange, error }: { photos: Photo[]; onChange: (next: SetStateAction<Photo[]>) => void; error?: string }) {
  const locale = useLocale(), t = sell[locale].photos;
  const input = useRef<HTMLInputElement>(null), drag = useRef<string>(null), queue = useRef<Photo[]>([]), active = useRef(0);
  const [over, setOver] = useState<string | null>(null), [note, setNote] = useState('');
  const patch = (id: string, x: Partial<Photo>) => onChange((l) => l.map((p) => (p.id === id ? { ...p, ...x } : p)));

  function pump() {
    while (active.current < PARALLEL && queue.current.length) {
      const { id, file } = queue.current.shift()!, body = new FormData();
      body.append('file', file!);
      active.current++;
      patch(id, { state: 'up' });
      api<{ url: string }>('/uploads', { body })
        .then(({ url }) => { patch(id, { state: 'done', url, file: undefined }); URL.revokeObjectURL(id); })
        .catch((e) => patch(id, { state: 'fail', why: !(e instanceof ApiFail) ? 'other' : e.code === 'network' ? 'network' : e.status === 413 ? 'size' : e.status === 422 ? 'photo' : 'other' }))
        .finally(() => { active.current--; pump(); });
    }
  }
  function add(files: File[]) {
    const room = MAX - photos.length;
    const fresh = files.slice(0, room).map((file): Photo => ({ id: URL.createObjectURL(file), file, ...(file.size > MAX_SIZE ? { state: 'fail', why: 'size' } : { state: 'wait' }) }));
    setNote(files.length > room ? t.tooMany : '');
    onChange((l) => [...l, ...fresh]);
    queue.current.push(...fresh.filter((p) => p.state === 'wait'));
    pump();
  }
  function retry(p: Photo) { patch(p.id, { state: 'wait', why: undefined }); queue.current.push(p); pump(); }
  function remove(p: Photo) {
    queue.current = queue.current.filter((x) => x.id !== p.id);
    URL.revokeObjectURL(p.id);
    onChange((l) => l.filter((x) => x.id !== p.id));
    input.current?.focus();
  }
  function shift(from: number, to: number) {
    if (from < 0 || to < 0 || to >= photos.length || from === to) return;
    onChange((l) => move(l, from, to));
    setNote(t.moved(to + 1));
  }
  const hasFiles = (e: DragEvent) => e.dataTransfer.types.includes('Files');
  const why = (p: Photo) => t.err[p.why ?? 'other'];

  return (
    <div className="grid gap-4"
      onDragOver={(e) => { if (hasFiles(e)) { e.preventDefault(); setOver('zone'); } }} onDragLeave={() => setOver(null)}
      onDrop={(e) => { if (!hasFiles(e)) return; e.preventDefault(); setOver(null); const files = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/')); if (files.length) add(files); }}>
      <div className={`grid justify-items-start gap-3 rounded-frame border border-dashed p-5 transition-colors duration-150 ${over === 'zone' ? 'border-anor-ink bg-anor-soft' : error ? 'border-err' : 'border-line-strong'}`}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className={buttonClass({ kind: 'secondary', className: `relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-anor-ink ${photos.length >= MAX ? 'pointer-events-none opacity-50' : 'cursor-pointer'}` })}>
            <ImagePlus {...icon} aria-hidden />{t.add}
            {/* HEIC ataylab yo'q: shunda iPhone suratni o'zi JPEG qilib beradi, API esa HEIC'ni ocholmaydi. */}
            <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" disabled={photos.length >= MAX} className="sr-only" aria-invalid={!!error || undefined} aria-describedby="photos-hint photos-error"
              onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; if (files.length) add(files); }} />
          </label>
          <span className="hidden text-ink-2 pointer-fine:inline">{t.drop}</span>
          <span className="text-ink-3">{photos.length} / {MAX}</span>
        </div>
        <p id="photos-hint" className="text-sm text-ink-3">{t.hint}</p>
        <p id="photos-error" className="flex items-center gap-1.5 text-sm text-err empty:hidden">{error && <><CircleAlert size={16} strokeWidth={1.75} aria-hidden />{error}</>}</p>
      </div>
      <p role="status" className="text-sm text-ink-2 empty:sr-only">{note}</p>
      <p role="alert" className="sr-only">{photos.map((p, i) => p.state === 'fail' && `${t.failed(i + 1)}: ${why(p)}. `)}</p>
      {photos.length > 0 && (
        <ol className="grid grid-cols-[repeat(auto-fill,minmax(9.25rem,1fr))] gap-x-3 gap-y-4">
          {photos.map((p, i) => (
            <li key={p.id} draggable
              onDragStart={(e) => { drag.current = p.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); }}
              onDragOver={(e) => { if (drag.current) { e.preventDefault(); e.stopPropagation(); setOver(p.id); } }}
              onDrop={(e) => { if (!drag.current) return; e.preventDefault(); e.stopPropagation(); shift(photos.findIndex((x) => x.id === drag.current), i); }}
              onDragEnd={() => { drag.current = null; setOver(null); }} className="cursor-grab">
              <div className={`relative aspect-[4/3] overflow-hidden rounded-pane bg-sunken ${over === p.id && drag.current !== p.id ? 'ring-3 ring-anor-ink' : ''}`}>
                <img src={p.url ? thumb(p.url) : p.id} alt={t.one(i + 1)} draggable={false} className={`size-full object-cover ${p.state === 'done' ? '' : 'opacity-30'}`} />
                {i === 0 && <span className="absolute left-2 top-2"><Badge tone="lit">{t.cover}</Badge></span>}
                {(p.state === 'wait' || p.state === 'up') && <span className="absolute inset-x-0 bottom-0 grid gap-1.5 bg-surface/85 p-2 text-sm font-medium">{t[p.state]}<span className={`h-1 rounded-full bg-anor ${p.state === 'up' ? 'animate-pulse' : 'w-1/6 opacity-50'}`} /></span>}
                {p.state === 'fail' && <span className="absolute inset-0 grid place-content-center justify-items-center gap-1.5 bg-surface/85 p-2 text-center text-sm font-medium text-err">{why(p)}{p.why !== 'size' && <Button kind="secondary" onClick={() => retry(p)}>{common[locale].action.retry}</Button>}</span>}
              </div>
              <div className="flex justify-between">
                {/* aria-disabled: chetga yetganda tugma fokusni yo'qotmasin */}
                <IconButton label={t.left} aria-disabled={i === 0} className="aria-disabled:opacity-40" onClick={() => shift(i, i - 1)}><ChevronLeft {...icon} /></IconButton>
                <IconButton label={t.right} aria-disabled={i === photos.length - 1} className="aria-disabled:opacity-40" onClick={() => shift(i, i + 1)}><ChevronRight {...icon} /></IconButton>
                <IconButton label={t.remove} onClick={() => remove(p)}><Trash2 {...icon} /></IconButton>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
