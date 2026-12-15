import { Skeleton } from '../ui/misc';

/** Sarlavha va chiziqli qatorlar: kabinetning deyarli hamma sahifasi shu shaklda. */
export default function RowsSkeleton() {
  return (
    <div>
      <Skeleton className="mb-8 h-10 w-56" />
      <div className="border-t">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex items-center gap-4 border-b py-4"><Skeleton className="size-11 shrink-0" /><div className="grid flex-1 gap-2"><Skeleton className="h-5 w-2/3" /><Skeleton className="h-4 w-1/3" /></div></div>)}</div>
    </div>
  );
}
