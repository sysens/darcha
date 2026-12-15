import { Skeleton } from '@/components/ui/misc';

export default function Loading() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b p-4"><Skeleton className="size-11" /><Skeleton className="h-5 w-40" /></div>
      <div className="grid flex-1 content-end gap-3 p-4"><Skeleton className="h-11 w-3/5" /><Skeleton className="h-16 w-2/3 justify-self-end" /><Skeleton className="h-11 w-2/5" /></div>
    </div>
  );
}
