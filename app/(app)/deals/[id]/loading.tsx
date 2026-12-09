import { Skeleton } from "@/components/ui/skeleton";

/** The detail page's shape: the stage card, the timeline and the details column. */
export default function DealDetailLoading() {
  return (
    <div className="flex flex-col gap-5">
      <Skeleton className="h-3.5 w-20" />

      <div className="border-b border-relay-hairline pb-5">
        <Skeleton className="h-7 w-72 max-w-full" />
        <Skeleton className="mt-2.5 h-3.5 w-56 max-w-full" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="surface rounded-3xl p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Skeleton className="h-2.5 w-12" />
                <Skeleton className="mt-2.5 h-5 w-36" />
                <Skeleton className="mt-2 h-3 w-44" />
              </div>
              <div className="text-right">
                <Skeleton className="ml-auto h-2.5 w-14" />
                <Skeleton className="mt-2.5 h-5 w-24" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 border-t border-relay-hairline-soft pt-4">
              <Skeleton className="h-9 w-40 rounded-xl" />
              <Skeleton className="h-9 w-20 rounded-xl" />
            </div>
          </div>

          <div className="surface rounded-3xl p-5">
            <Skeleton className="h-2.5 w-16" />
            <div className="mt-4 flex flex-col gap-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex gap-3">
                  <Skeleton className="size-7 rounded-full" />
                  <div className="flex-1">
                    <Skeleton className="h-3.5 w-2/3" />
                    <Skeleton className="mt-1.5 h-3 w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 2 }).map((_, index) => (
              <div key={index} className="surface rounded-3xl p-5">
                <Skeleton className="h-2.5 w-14" />
                <Skeleton className="mt-4 h-3.5 w-3/4" />
                <Skeleton className="mt-2 h-3 w-1/2" />
                <Skeleton className="mt-4 h-3.5 w-2/3" />
              </div>
            ))}
          </div>
        </div>

        <div className="surface rounded-3xl p-5">
          <Skeleton className="h-2.5 w-14" />
          <div className="mt-4 flex flex-col gap-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center justify-between gap-3">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-24" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
