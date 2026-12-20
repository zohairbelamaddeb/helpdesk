import { Skeleton } from '@/components/ui/skeleton';
export function LoadingBlock({ rows = 5 }) {
    return (<div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (<Skeleton key={i} className="h-12 w-full"/>))}
    </div>);
}
export function LoadingPage() {
    return (<div className="space-y-4 p-6">
      <Skeleton className="h-8 w-56"/>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (<Skeleton key={i} className="h-28 w-full"/>))}
      </div>
      <Skeleton className="h-72 w-full"/>
    </div>);
}
