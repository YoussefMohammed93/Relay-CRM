import { Skeleton } from "@/components/ui/skeleton";

/** The board's own shape: stat cards, the filter row, then the columns and their cards. */
export default function DealsLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="border-b border-relay-hairline pb-5">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="mt-2.5 h-3.5 w-72 max-w-full" />
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="surface rounded-3xl p-3.5 sm:p-5">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-3 h-6 w-24" />
            <Skeleton className="mt-2 h-2.5 w-28" />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-9 w-full rounded-xl sm:w-64" />
        <Skeleton className="h-9 flex-1 rounded-xl sm:w-36 sm:flex-none" />
        <Skeleton className="h-9 flex-1 rounded-xl sm:w-36 sm:flex-none" />
        <Skeleton className="h-9 w-full rounded-xl sm:w-36" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
        {Array.from({ length: 5 }).map((_, column) => (
          <div
            key={column}
            className="flex flex-col gap-2 rounded-2xl border border-relay-hairline-soft p-2 lg:w-[268px] lg:shrink-0"
          >
            <div className="flex items-start justify-between gap-2 px-1 pt-0.5">
              <div>
                <Skeleton className="h-3 w-24" />
                <Skeleton className="mt-1.5 h-2.5 w-20" />
              </div>
              <Skeleton className="h-4 w-6 rounded-full" />
            </div>
            {Array.from({ length: column === 0 ? 3 : 2 }).map((__, card) => (
              <div key={card} className="deal-card rounded-2xl px-3 py-2.5">
                <Skeleton className="h-3 w-4/5" />
                <Skeleton className="mt-2 h-2.5 w-1/2" />
                <div className="mt-3 flex items-center justify-between">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="size-5 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
