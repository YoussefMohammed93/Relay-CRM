import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the dashboard: the header rule, then the four KPI cards in the same grid. */
export default function DashboardLoading() {
  return (
    <div className="relative isolate flex min-h-[calc(100dvh-12.5rem)] lg:min-h-[calc(100dvh-7rem)] flex-col gap-6">
      <div aria-hidden className="dashboard-backdrop -z-10" />

      <div className="relative flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4 border-b border-relay-hairline pb-5">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="dashboard-card rounded-3xl p-5">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="mt-3 h-7 w-28" />
              <Skeleton className="mt-2 h-3 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
