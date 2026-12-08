import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the inbox: the header rule, the search and filters, then the rows. */
export default function InboxLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2 border-b border-relay-hairline pb-5">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-3">
          <Skeleton className="h-9 w-full rounded-xl" />
          <div className="flex items-center gap-1.5 rounded-2xl border border-relay-hairline bg-relay-raised/50 p-1.5">
            <Skeleton className="h-8 w-16 rounded-xl" />
            <Skeleton className="h-8 w-20 rounded-xl" />
            <Skeleton className="h-8 w-32 rounded-xl" />
          </div>

          <ul className="flex flex-col gap-1.5">
            {Array.from({ length: 6 }).map((_, index) => (
              <li
                key={index}
                className="rounded-2xl border border-relay-card-border bg-relay-raised/40 px-3.5 py-3"
              >
                <div className="flex items-start gap-3">
                  <Skeleton className="size-8 shrink-0 rounded-full" />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-2.5 w-10" />
                    </div>
                    <Skeleton className="h-3 w-4/5" />
                    <Skeleton className="h-2.5 w-3/5" />
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-2.5 w-20" />
                      <Skeleton className="h-2.5 w-16" />
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* the panel only exists from lg up, exactly like the real page */}
        <div className="hidden min-w-0 flex-col gap-3 lg:flex">
          <div className="surface rounded-3xl border border-relay-card-border p-5">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
            <Skeleton className="mt-5 h-5 w-3/5" />
            <Skeleton className="mt-2 h-3 w-40" />
            <div className="mt-4 flex gap-2 border-t border-relay-hairline-soft pt-4">
              <Skeleton className="h-8 w-32 rounded-xl" />
              <Skeleton className="h-8 w-40 rounded-xl" />
              <Skeleton className="h-8 w-28 rounded-xl" />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-11/12" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-16 rounded-2xl" />
            <Skeleton className="h-16 rounded-2xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
