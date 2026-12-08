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
        <Skeleton className="h-9 w-full rounded-xl sm:w-[130px]" />
        <Skeleton className="h-9 w-full rounded-xl sm:w-[130px]" />
      </div>

      {/* below sm the real page is a card list, so the placeholder is one too */}
      <div className="flex flex-col gap-2 sm:hidden">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="surface rounded-2xl border border-relay-card-border px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Skeleton className="size-9 shrink-0 rounded-full" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3.5 w-32" />
                  <Skeleton className="h-3 w-44" />
                </div>
              </div>
              <Skeleton className="h-3.5 w-16 shrink-0" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="h-2.5 w-16" />
              <Skeleton className="h-2.5 w-12" />
            </div>
          </div>
        ))}
      </div>

      <div className="surface hidden overflow-hidden rounded-2xl border border-relay-card-border sm:block">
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
