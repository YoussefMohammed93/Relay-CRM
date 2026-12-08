import { Skeleton } from "@/components/ui/skeleton";

export default function ContactsLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4 border-b border-relay-hairline pb-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-36" />
          <Skeleton className="h-4 w-72" />
        </div>
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 min-w-[220px] flex-1 rounded-xl" />
        <Skeleton className="h-9 w-[140px] rounded-xl" />
        <Skeleton className="h-9 w-[150px] rounded-xl" />
        <Skeleton className="h-9 w-[130px] rounded-xl" />
        <Skeleton className="h-9 w-[130px] rounded-xl" />
      </div>

      <div className="surface border border-relay-card-border overflow-hidden rounded-2xl">
        <div className="border-b border-relay-hairline px-4 py-3">
          <Skeleton className="h-3 w-full max-w-[520px]" />
        </div>
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-relay-hairline-soft px-4 py-4 last:border-0"
          >
            <Skeleton className="size-8 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-44" />
            </div>
            <Skeleton className="hidden h-4 w-28 md:block" />
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="hidden h-6 w-28 lg:block" />
            <Skeleton className="hidden h-4 w-16 lg:block" />
          </div>
        ))}
      </div>

      {/* the pager row the real page ends with, so nothing jumps when data lands */}
      <div className="flex flex-col gap-3 border-t border-relay-hairline-soft pt-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-4 w-40" />
        <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-3">
          <Skeleton className="h-9 w-[124px] rounded-xl" />
          <Skeleton className="h-8 w-[172px] rounded-xl" />
        </div>
      </div>
    </div>
  );
}
