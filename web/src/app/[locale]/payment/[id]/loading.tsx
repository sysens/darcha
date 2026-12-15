import { Skeleton } from '@/components/ui/misc';

export default function Loading() {
  return <div className="wrap grid max-w-xl gap-4 py-12"><Skeleton className="size-12" /><Skeleton className="h-9 w-64" /><Skeleton className="h-24" /></div>;
}
