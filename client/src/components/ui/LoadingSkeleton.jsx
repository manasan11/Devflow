export const CardSkeleton = () => (
  <div className="card p-6 space-y-4 animate-pulse">
    <div className="skeleton h-4 w-3/4" />
    <div className="skeleton h-3 w-1/2" />
    <div className="flex gap-2">
      <div className="skeleton h-6 w-16 rounded-full" />
      <div className="skeleton h-6 w-16 rounded-full" />
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="flex gap-4 p-4">
        <div className="skeleton h-4 w-8" />
        <div className="skeleton h-4 flex-1" />
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-4 w-20" />
      </div>
    ))}
  </div>
);

export const ProfileSkeleton = () => (
  <div className="card p-8 animate-pulse space-y-6">
    <div className="flex items-center gap-4">
      <div className="skeleton w-20 h-20 rounded-full" />
      <div className="space-y-2">
        <div className="skeleton h-5 w-48" />
        <div className="skeleton h-4 w-32" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-full" />
      <div className="skeleton h-4 w-full" />
    </div>
  </div>
);

export const KanbanSkeleton = () => (
  <div className="flex gap-4 overflow-x-auto pb-4">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="flex-shrink-0 w-72 space-y-3 animate-pulse">
        <div className="skeleton h-8 w-32" />
        {Array.from({ length: 3 }).map((_, j) => (
          <div key={j} className="skeleton h-32 w-full rounded-xl" />
        ))}
      </div>
    ))}
  </div>
);
