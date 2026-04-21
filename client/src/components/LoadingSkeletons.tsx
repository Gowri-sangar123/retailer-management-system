import { Skeleton } from '@/components/ui/skeleton';

export const MetricCardSkeleton = () => (
  <div className="p-6 bg-card rounded-lg border border-border space-y-3">
    <Skeleton className="h-4 w-24" />
    <Skeleton className="h-8 w-32" />
    <Skeleton className="h-3 w-20" />
  </div>
);

export const ChartSkeleton = () => (
  <div className="p-6 bg-card rounded-lg border border-border space-y-4">
    <Skeleton className="h-6 w-32" />
    <div className="h-64 flex items-end gap-2">
      {Array.from({ length: 12 }).map((_, i) => (
        <Skeleton key={i} className="flex-1 h-full" />
      ))}
    </div>
  </div>
);

export const TableRowSkeleton = () => (
  <tr className="border-b border-border">
    <td className="p-4"><Skeleton className="h-4 w-32" /></td>
    <td className="p-4"><Skeleton className="h-4 w-24" /></td>
    <td className="p-4"><Skeleton className="h-4 w-20" /></td>
    <td className="p-4"><Skeleton className="h-4 w-16" /></td>
    <td className="p-4"><Skeleton className="h-6 w-20 rounded-full" /></td>
    <td className="p-4 text-right"><Skeleton className="h-8 w-16 ml-auto" /></td>
  </tr>
);

export const TableSkeleton = () => (
  <div className="bg-card rounded-lg border border-border overflow-hidden">
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-muted border-b border-border">
          <tr>
            <th className="p-4 text-left"><Skeleton className="h-4 w-24" /></th>
            <th className="p-4 text-left"><Skeleton className="h-4 w-20" /></th>
            <th className="p-4 text-left"><Skeleton className="h-4 w-16" /></th>
            <th className="p-4 text-left"><Skeleton className="h-4 w-16" /></th>
            <th className="p-4 text-left"><Skeleton className="h-4 w-16" /></th>
            <th className="p-4 text-right"><Skeleton className="h-4 w-16" /></th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, i) => (
            <TableRowSkeleton key={i} />
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export const FormSkeleton = () => (
  <div className="space-y-4">
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-10 w-full" />
    <div className="grid grid-cols-2 gap-4">
      <Skeleton className="h-10" />
      <Skeleton className="h-10" />
    </div>
    <Skeleton className="h-32 w-full" />
    <Skeleton className="h-10 w-full" />
  </div>
);
