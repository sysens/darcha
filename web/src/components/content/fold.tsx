'use client';
import { Collapsible } from '@animate-ui/react/primitives/base-ui/collapsible';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

/** Ochiladigan qator. Yopiq matn ham sahifada turadi: brauzer qidiruvi (Ctrl+F) uni topib, o'zi ochadi. */
export const Fold = ({ title, open = false, className = '', children }: { title: string; open?: boolean; className?: string; children: ReactNode }) => (
  <Collapsible.Root key={String(open)} defaultOpen={open} className={`border-b ${className}`}>
    <Collapsible.Trigger className="group flex min-h-14 w-full items-center justify-between gap-4 py-3.5 text-left font-medium hover:text-anor-ink">
      {title}<ChevronDown size={20} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-3 transition-transform duration-200 group-data-panel-open:rotate-180" />
    </Collapsible.Trigger>
    <Collapsible.Panel hiddenUntilFound><div className="pb-5">{children}</div></Collapsible.Panel>
  </Collapsible.Root>
);
