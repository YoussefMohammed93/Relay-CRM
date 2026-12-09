"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CaretLeft, CaretRight, SpinnerGap } from "@phosphor-icons/react";

import { FilterSelect } from "@/components/ui/filter-select";
import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS } from "@/lib/pagination";
import { cn } from "@/lib/utils";

/**
 * One pager for every list. The page lives in the URL, so a refresh, a shared
 * link and the back button all land on the same slice.
 *
 * It also owns the "next page is coming" state: the navigation runs inside a
 * transition, and while the server renders the new page the rows dim and a
 * spinner sits over them, so loading is visible instead of looking like a
 * freeze.
 */

type PagerProps = {
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  firstRow: number;
  lastRow: number;
  /** "companies" / "contacts", for the "showing 1-10 of 24 companies" line. */
  noun: string;
  children: React.ReactNode;
};

export function PagedList({ total, page, pageSize, pageCount, firstRow, lastRow, noun, children }: PagerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = React.useTransition();
  // the page being fetched: the pill names it while the old rows are still on screen
  const [target, setTarget] = React.useState<number | null>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  // where the pill sits, measured against the part of the table that is on screen
  const [pillTop, setPillTop] = React.useState<number | null>(null);

  // The pill belongs in the middle of the table, and on a phone the table is
  // taller than the window: centring on the whole element would push the pill
  // below the fold, so it is centred on the visible slice instead.
  React.useLayoutEffect(() => {
    if (!pending) {
      setPillTop(null);
      return;
    }
    const box = listRef.current;
    if (!box) return;
    const scroller = document.getElementById("app-scroll");
    const place = () => {
      const rect = box.getBoundingClientRect();
      const viewTop = scroller ? scroller.getBoundingClientRect().top : 0;
      const viewBottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight;
      const top = Math.max(rect.top, viewTop);
      const bottom = Math.min(rect.bottom, viewBottom);
      setPillTop(Math.round((top + bottom) / 2 - rect.top));
    };
    place();
    window.addEventListener("resize", place);
    scroller?.addEventListener("scroll", place, { passive: true });
    return () => {
      window.removeEventListener("resize", place);
      scroller?.removeEventListener("scroll", place);
    };
  }, [pending]);

  const go = React.useCallback(
    (next: { page?: number; pageSize?: number }) => {
      const search = new URLSearchParams(params.toString());
      const nextPage = next.page ?? page;
      const nextSize = next.pageSize ?? pageSize;

      if (nextSize === DEFAULT_PAGE_SIZE) search.delete("perPage");
      else search.set("perPage", String(nextSize));

      if (nextPage <= 1) search.delete("page");
      else search.set("page", String(nextPage));

      const query = search.toString();
      setTarget(nextPage);

      // Back to the very top of the page, so the search bar and the filters are
      // in view when the new page lands, not just the first row. The header bar
      // lives inside the scroll container, so scrolling that to 0 does it.
      // Motion is skipped when the person asked for reduced motion.
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior: ScrollBehavior = reduce ? "auto" : "smooth";
      const scroller = document.getElementById("app-scroll");
      if (scroller) scroller.scrollTo({ top: 0, behavior });
      else window.scrollTo({ top: 0, behavior });

      startTransition(() => {
        router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
      });
    },
    [params, pathname, page, pageSize, router],
  );

  const pages = React.useMemo(() => pageWindow(page, pageCount), [page, pageCount]);

  return (
    <div className="flex flex-col gap-3">
      <div ref={listRef} className="relative scroll-mt-4">
        <div
          aria-busy={pending}
          className={cn(
            // The table keeps its own surface while the next page loads: only
            // the spinner appears, nothing dims or goes see-through.
            pending && "pointer-events-none select-none",
          )}
        >
          {children}
        </div>

        {pending ? (
          <div
            className="pointer-events-none absolute inset-x-0 z-20 flex -translate-y-1/2 justify-center"
            style={{ top: pillTop ?? "50%" }}
          >
            <span
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 rounded-full border border-relay-card-border px-3.5 py-2 text-[12.5px] font-medium text-relay-text-1 shadow-[0_18px_40px_-20px_rgba(0,3,12,0.9)]"
              style={{ background: "var(--relay-popup-surface)", backdropFilter: "var(--relay-blur)" }}
            >
              <SpinnerGap size={15} className="animate-spin text-relay-accent" />
              Loading page {target ?? page}…
            </span>
          </div>
        ) : null}
      </div>

      <nav
        aria-label={`${noun} pagination`}
        className="flex flex-col gap-3 border-t border-relay-hairline-soft pt-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <p className="text-[12px] text-relay-text-3">
          Showing{" "}
          <span className="font-medium tabular-nums text-relay-text-2">
            {firstRow}–{lastRow}
          </span>{" "}
          of <span className="font-medium tabular-nums text-relay-text-2">{total}</span> {noun}
        </p>

        <div className="flex items-center justify-between gap-2 sm:justify-end sm:gap-3">
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-relay-text-3">Per page</span>
            <FilterSelect
              ariaLabel="Rows per page"
              value={String(pageSize)}
              disabled={pending}
              onChange={(value) => go({ page: 1, pageSize: Number(value) })}
              options={PAGE_SIZE_OPTIONS.map((size) => ({ value: String(size), label: String(size) }))}
              className="w-[76px] min-w-0"
            />
          </div>

          <div className="flex items-center gap-1">
            <PageButton
              label="Previous page"
              disabled={pending || page <= 1}
              onClick={() => go({ page: page - 1 })}
            >
              <CaretLeft size={14} />
            </PageButton>

            <span className="px-1 text-[12px] tabular-nums text-relay-text-2 sm:hidden">
              Page {page} of {pageCount}
            </span>

            <div className="hidden items-center gap-1 sm:flex">
              {pages.map((entry, index) =>
                entry === "gap" ? (
                  <span key={`gap-${index}`} className="px-1 text-[12px] text-relay-text-3">
                    …
                  </span>
                ) : (
                  <button
                    key={entry}
                    type="button"
                    aria-label={`Page ${entry}`}
                    aria-current={entry === page ? "page" : undefined}
                    disabled={pending}
                    onClick={() => go({ page: entry })}
                    className={cn(
                      "h-8 min-w-8 rounded-xl border px-2 text-[12.5px] font-medium tabular-nums transition-colors disabled:opacity-60",
                      entry === page
                        ? "border-relay-accent/45 bg-relay-accent-soft text-relay-text-1"
                        : "border-transparent text-relay-text-2 hover:border-relay-card-border hover:bg-relay-raised-hover hover:text-relay-text-1",
                    )}
                  >
                    {entry}
                  </button>
                ),
              )}
            </div>

            <PageButton
              label="Next page"
              disabled={pending || page >= pageCount}
              onClick={() => go({ page: page + 1 })}
            >
              <CaretRight size={14} />
            </PageButton>
          </div>
        </div>
      </nav>
    </div>
  );
}

function PageButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-xl border border-relay-card-border text-relay-text-2 transition-colors hover:bg-relay-raised-hover hover:text-relay-text-1 disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-relay-text-2"
    >
      {children}
    </button>
  );
}

/** First, last, the current page and its neighbours, with gaps between them. */
function pageWindow(page: number, pageCount: number): (number | "gap")[] {
  const entries: (number | "gap")[] = [];

  for (let n = 1; n <= pageCount; n += 1) {
    const near = Math.abs(n - page) <= 1;
    if (n === 1 || n === pageCount || near) {
      entries.push(n);
    } else if (entries[entries.length - 1] !== "gap") {
      entries.push("gap");
    }
  }

  return entries;
}
