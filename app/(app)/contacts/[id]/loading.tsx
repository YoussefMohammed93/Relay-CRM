import { Skeleton } from "@/components/ui/skeleton";

/**
 * Mirrors the contact detail page so nothing jumps when the data lands:
 * back link, header card with avatar and contact chips, the four stats,
 * the tabs row and the first card under them.
 */
export default function ContactDetailLoading() {
  return (
    <div className="flex flex-col gap-5">
      <Skeleton className="h-4 w-20" />

      <div className="surface border border-relay-card-border rounded-2xl px-5 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <Skeleton className="size-12 shrink-0 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-7 w-48" />
              <Skeleton className="h-4 w-40" />
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-8 w-44 rounded-xl" />
                <Skeleton className="h-8 w-36 rounded-xl" />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-9 w-24 rounded-2xl" />
            <Skeleton className="h-9 w-24 rounded-2xl" />
            <Skeleton className="h-9 w-9 rounded-2xl" />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-relay-hairline pt-4 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-24" />
            </div>
          ))}
        </div>
      </div>

      <Skeleton className="h-12 w-[320px] max-w-full rounded-2xl" />

      <div className="surface border border-relay-card-border overflow-hidden rounded-2xl">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-3 border-b border-relay-hairline-soft px-4 py-3.5 last:border-0"
          >
            <Skeleton className="h-4 w-40" />
            <Skeleton className="ml-auto h-4 w-24" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
