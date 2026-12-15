import { Skeleton } from '@/components/ui/misc';

export default function Loading() {
  return (
    <div aria-busy="true">
      <Skeleton className="mb-8 h-10 w-56" />
      {Array.from({ length: 7 }, (_, i) => <div key={i} className="flex items-center gap-4 border-b py-4"><Skeleton className="h-12 w-20 shrink-0" /><div className="grid flex-1 gap-2"><Skeleton className="h-4 w-3/5" /><Skeleton className="h-4 w-2/5" /></div></div>)}
    </div>
  );
}
