import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the tasks page: the header rule, the search and filters, then the rows. */
export default function TasksLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 border-b border-relay-hairline pb-5">
        <Skeleton className="h-7 w-20" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>

      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-full rounded-xl" />
        <div className="flex items-center gap-1.5 rounded-2xl border border-relay-hairline bg-relay-raised/50 p-1.5">
          <Skeleton className="h-8 w-14 rounded-xl" />
          <Skeleton className="h-8 w-24 rounded-xl" />
          <Skeleton className="h-8 w-24 rounded-xl" />
          <Skeleton className="h-8 w-16 rounded-xl" />
        </div>
      </div>

      {/* the cards a phone sees */}
      <div className="flex flex-col gap-2 md:hidden">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="surface flex flex-col gap-2 rounded-2xl border border-relay-card-border px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-12 rounded-full" />
            </div>
            <Skeleton className="h-3 w-56" />
            <Skeleton className="mt-1 h-7 w-24 rounded-2xl" />
          </div>
        ))}
      </div>

      {/* the table from md up */}
      <div className="surface hidden overflow-hidden rounded-2xl border border-relay-card-border md:block">
        <div className="flex items-center gap-4 border-b border-relay-hairline px-4 py-3">
          <Skeleton className="h-2.5 w-12" />
          <Skeleton className="h-2.5 w-16" />
          <Skeleton className="h-2.5 w-10" />
        </div>
        <ul>
          {Array.from({ length: 6 }).map((_, index) => (
            <li key={index} className="flex items-center gap-4 border-b border-relay-hairline-soft px-4 py-3 last:border-0">
              <Skeleton className="h-3.5 w-48" />
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="ml-auto h-7 w-24 rounded-2xl" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
