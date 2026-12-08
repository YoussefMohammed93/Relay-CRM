import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the real companies page: same header, same four controls, same columns. */
export default function CompaniesLoading() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-end justify-between gap-4 border-b border-relay-hairline pb-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-9 w-[124px] rounded-xl" />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="h-9 w-full rounded-xl sm:min-w-[220px] sm:flex-1" />
        <Skeleton className="h-9 w-[140px] rounded-xl" />
        <Skeleton className="h-9 w-[140px] rounded-xl" />
        <Skeleton className="h-9 w-[130px] rounded-xl" />
      </div>

      {/* below sm the real page is a card list, so the placeholder is one too */}
      <div className="flex flex-col gap-2 sm:hidden">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="surface rounded-2xl border border-relay-card-border px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1.5">
                <Skeleton className="h-3.5 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
              <Skeleton className="h-3.5 w-20 shrink-0" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <Skeleton className="size-5 shrink-0 rounded-full" />
              <Skeleton className="h-2.5 w-28" />
              <Skeleton className="h-2.5 w-14" />
              <Skeleton className="h-2.5 w-16" />
            </div>
          </div>
        ))}
      </div>

      <div className="surface hidden border border-relay-card-border overflow-hidden sm:block">
        <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-relay-hairline text-left text-[11px] uppercase tracking-[0.12em] text-relay-text-3">
              <th className="px-4 py-3 font-medium">Company</th>
              <th className="px-4 py-3 font-medium">Industry</th>
              <th className="px-4 py-3 text-right font-medium">Contacts</th>
              <th className="px-4 py-3 text-right font-medium">Open pipeline</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Owner</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Last activity</th>
              <th className="hidden w-10 px-2 py-3 sm:table-cell" />
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, index) => (
              <tr key={index} className="border-b border-relay-hairline-soft last:border-0">
                <td className="px-3 py-3 sm:px-4">
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Skeleton className="h-4 w-20" />
                </td>
                <td className="px-3 py-3 sm:px-4">
                  <Skeleton className="ml-auto h-4 w-6" />
                </td>
                <td className="px-3 py-3 sm:px-4">
                  <Skeleton className="ml-auto h-4 w-20" />
                </td>
                <td className="hidden px-4 py-3 lg:table-cell">
                  <div className="flex items-center gap-2">
                    <Skeleton className="size-6 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                </td>
                <td className="hidden px-4 py-3 lg:table-cell">
                  <Skeleton className="h-4 w-16" />
                </td>
                <td className="hidden px-2 py-3 sm:table-cell">
                  <Skeleton className="ml-auto size-3.5" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>

      {/* the pager row the real page ends with, so nothing jumps when data lands */}
      <div className="flex flex-col gap-3 border-t border-relay-hairline-soft pt-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-4 w-44" />
        <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-3">
          <Skeleton className="h-9 w-[124px] rounded-xl" />
          <Skeleton className="h-8 w-[172px] rounded-xl" />
        </div>
      </div>
    </div>
  );
}
