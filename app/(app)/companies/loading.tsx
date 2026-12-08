import { Skeleton } from "@/components/ui/skeleton";

export default function CompaniesLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4 border-b border-relay-hairline pb-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-8 w-28 rounded-xl" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-9 flex-1 min-w-[220px] rounded-xl" />
        <Skeleton className="h-9 w-[140px] rounded-xl" />
        <Skeleton className="h-9 w-[140px] rounded-xl" />
        <Skeleton className="h-9 w-[130px] rounded-xl" />
      </div>

      <div className="glass glass-edge overflow-hidden rounded-2xl">
        <div className="border-b border-relay-hairline px-4 py-3">
          <Skeleton className="h-3 w-full max-w-[520px]" />
        </div>
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-b border-relay-hairline-soft px-4 py-4 last:border-0"
          >
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-28" />
            </div>
            <Skeleton className="hidden h-4 w-24 md:block" />
            <Skeleton className="h-4 w-10" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="hidden h-6 w-28 lg:block" />
            <Skeleton className="hidden h-4 w-16 lg:block" />
          </div>
        ))}
      </div>
    </div>
  );
}
