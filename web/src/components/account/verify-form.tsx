'use client';
import { FileImage, X } from 'lucide-react';
import { type SubmitEvent, useRef, useState } from 'react';
import type { Verification } from '@shared';
import { account } from '@/i18n/account';
import { api } from '@/lib/api';
import { useLocale } from '../link';
import { Button, IconButton } from '../ui/button';
import { Choice } from '../ui/field';
import { FilePick, MAX_FILE } from './file-pick';
import { useAct } from './use-act';

const MAX = 5;

export function VerifyForm() {
  const t = account[useLocale()].verify, { busy, act } = useAct();
  const [kind, setKind] = useState<Verification['kind']>('person'), [files, setFiles] = useState<File[]>([]), [error, setError] = useState(''), [step, setStep] = useState('');
  // Yuklangan hujjat qayta urinishda yana yuborilmaydi: soatiga 20 ta fayl chegarasi bor.
  const keys = useRef(new Map<File, string>());

  function pick(more: File[]) {
    const big = more.find((f) => f.size > MAX_FILE), next = [...files, ...more.filter((f) => f.size <= MAX_FILE)];
    setError(big ? t.tooBig(big.name) : next.length > MAX ? t.tooMany : '');
    setFiles(next.slice(0, MAX));
  }
  async function send(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!files.length) return setError(t.none);
    setError('');
    await act(async () => {
      for (const [i, file] of files.entries()) {
        if (keys.current.has(file)) continue;
        setStep(t.uploading(i + 1, files.length));
        const body = new FormData();
        body.append('file', file);
        keys.current.set(file, (await api<{ key: string }>('/uploads/private', { body })).key);
      }
      await api('/me/verification', { body: { kind, files: files.map((f) => keys.current.get(f)) } });
    }, t.sent);
    setStep('');
  }
  return (
    <form onSubmit={send} className="grid max-w-xl gap-6">
      <div className="grid gap-2">
        <Choice legend={t.kind} name="kind" value={kind} options={[{ value: 'person', label: t.person }, { value: 'agency', label: t.agency }]} onChange={setKind} />
        <p aria-live="polite" className="text-ink-2">{kind === 'person' ? t.personDocs : t.agencyDocs}</p>
      </div>
      <fieldset disabled={busy} className="grid min-w-0 justify-items-start gap-2">
        <legend className="mb-1.5 text-sm font-medium text-ink-2">{t.files}</legend>
        {files.length > 0 && (
          <ul aria-label={t.chosen} className="w-full border-t">
            {files.map((f, i) => (
              <li key={i} className="flex items-center gap-3 border-b py-1"><FileImage size={20} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-3" /><span className="min-w-0 flex-1 truncate">{f.name}</span><IconButton label={t.remove(f.name)} onClick={() => { setFiles(files.filter((x) => x !== f)); setError(''); }}><X size={20} strokeWidth={1.75} /></IconButton></li>
            ))}
          </ul>
        )}
        {files.length < MAX && <FilePick label={t.pick} multiple disabled={busy} describedBy="files-hint" onPick={pick} />}
        <p id="files-hint" className="text-sm text-ink-3">{t.filesHint}</p>
        <p role="alert" className="text-sm text-err empty:hidden">{error}</p>
      </fieldset>
      <div className="grid justify-items-start gap-2">
        <Button type="submit" busy={busy}>{t.send}</Button>
        <p role="status" className="text-sm text-ink-2 empty:hidden">{step}</p>
        <p className="text-sm text-ink-3">{t.privacy}</p>
      </div>
    </form>
  );
}
