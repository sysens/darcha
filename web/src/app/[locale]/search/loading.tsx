import { Skeleton } from '@/components/ui/misc';

export default function Loading() {
  return (
    <div className="wrap py-2" aria-busy>
      <Skeleton className="h-11 rounded-control" />
      <Skeleton className="mt-8 h-9 w-2/3 max-w-lg" /><Skeleton className="mt-3 h-5 w-32" />
      <div className="mt-8 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="grid gap-3"><Skeleton className="aspect-[4/3] rounded-frame" /><Skeleton className="h-6 w-2/5" /><Skeleton className="h-5 w-4/5" /><Skeleton className="h-5 w-3/5" /></div>)}
      </div>
    </div>
  );
}
