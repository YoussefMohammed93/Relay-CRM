import { Skeleton } from "@/components/ui/skeleton";

/** The message page: the list column from lg up, the message everywhere. */
export default function MessageLoading() {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
      <div className="hidden min-w-0 flex-col gap-3 lg:flex">
        <Skeleton className="h-9 w-full rounded-xl" />
        <ul className="flex flex-col gap-1.5">
          {Array.from({ length: 6 }).map((_, index) => (
            <li key={index} className="rounded-2xl border border-relay-card-border bg-relay-raised/40 px-3.5 py-3">
              <div className="flex items-start gap-3">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-3 w-4/5" />
                  <Skeleton className="h-2.5 w-3/5" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-16 rounded-lg lg:hidden" />
        <div className="surface rounded-3xl border border-relay-card-border p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3 w-44" />
            </div>
          </div>
          <Skeleton className="mt-5 h-5 w-3/5" />
          <Skeleton className="mt-2 h-3 w-40" />
          <div className="mt-4 flex flex-wrap gap-2 border-t border-relay-hairline-soft pt-4">
            <Skeleton className="h-8 w-32 rounded-xl" />
            <Skeleton className="h-8 w-40 rounded-xl" />
            <Skeleton className="h-8 w-28 rounded-xl" />
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-11/12" />
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-3 w-2/3" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-16 rounded-2xl" />
          <Skeleton className="h-16 rounded-2xl" />
        </div>
        <Skeleton className="h-28 rounded-2xl" />
      </div>
    </div>
  );
}
