import { ChevronDown } from 'lucide-react';
import type { ComponentProps } from 'react';

/** Ochiladigan qator: brauzerning o'z <details> elementi. */
export const Fold = ({ title, className = '', children, ...p }: Omit<ComponentProps<'details'>, 'title'> & { title: string }) => (
  <details className={`group border-b ${className}`} {...p}>
    <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3.5 font-medium hover:text-anor-ink [&::-webkit-details-marker]:hidden">
      {title}<ChevronDown size={20} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-3 transition-transform duration-200 group-open:rotate-180" />
    </summary>
    <div className="pb-5">{children}</div>
  </details>
);
