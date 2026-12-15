'use client';
import { ImageUp } from 'lucide-react';
import { buttonClass } from '../ui/button';

export const MAX_FILE = 12_000_000;

/** Tugma ko'rinishidagi <input type="file">. `accept` da HEIC ataylab yo'q: shunda iPhone suratni o'zi JPEG qilib beradi (API HEVC'ni ocholmaydi). */
export function FilePick({ label, multiple, disabled, describedBy, onPick }: { label: string; multiple?: boolean; disabled?: boolean; describedBy?: string; onPick: (files: File[]) => void }) {
  return (
    <label className={buttonClass({ kind: 'secondary', className: `relative cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-anor-ink ${disabled ? 'pointer-events-none opacity-60' : ''}` })}>
      <ImageUp size={20} strokeWidth={1.75} aria-hidden />{label}
      <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} disabled={disabled} aria-describedby={describedBy} className="sr-only"
        onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ''; if (files.length) onPick(files); }} />
    </label>
  );
}
