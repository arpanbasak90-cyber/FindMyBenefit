export interface LoadingSkeletonProps {
  count?: number;
  columns?: 1 | 2;
}

export function LoadingSkeleton({ count = 2, columns = 2 }: LoadingSkeletonProps) {
  const gridClass = columns === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1';

  return (
    <div className={`grid ${gridClass} gap-gutter-md`} aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg flex flex-col gap-gutter-md animate-pulse"
        >
          <div className="flex justify-between">
            <div className="h-5 w-24 rounded-full bg-light-surface-container-high" />
            <div className="h-5 w-28 rounded-full bg-light-surface-container-high" />
          </div>
          <div className="h-6 w-3/4 rounded-DEFAULT bg-light-surface-container-high" />
          <div className="h-4 w-full rounded-DEFAULT bg-light-surface-container" />
          <div className="h-4 w-5/6 rounded-DEFAULT bg-light-surface-container" />
          <div className="pt-gutter-sm border-t border-light-outline-variant flex justify-between">
            <div className="h-9 w-28 rounded-DEFAULT bg-light-surface-container-high" />
            <div className="h-9 w-9 rounded-DEFAULT bg-light-surface-container" />
          </div>
        </div>
      ))}
    </div>
  );
}
