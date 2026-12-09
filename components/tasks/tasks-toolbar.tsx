"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { FilterSelect } from "@/components/ui/filter-select";
import { cn } from "@/lib/utils";
import type { TaskCounts, TaskFilter } from "@/lib/queries/task";

const FILTERS: { key: TaskFilter; label: string; countKey: keyof TaskCounts }[] = [
  { key: "all", label: "All", countKey: "all" },
  { key: "mine", label: "My tasks", countKey: "mine" },
  { key: "overdue", label: "Overdue", countKey: "overdue" },
  { key: "done", label: "Done", countKey: "done" },
];

const PRIORITIES = [
  { value: "", label: "Any priority" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
];

export function TasksToolbar({
  counts,
  owners,
}: {
  counts: TaskCounts;
  owners: { id: string; name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [query, setQuery] = React.useState(params.get("q") ?? "");
  const active = (params.get("filter") as TaskFilter) ?? "all";
  const priority = params.get("priority") ?? "";
  const owner = params.get("owner") ?? "";
  const hasExtras = Boolean(priority || owner || (params.get("q") ?? ""));

  const setParam = React.useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      const search = next.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );

  React.useEffect(() => {
    const current = params.get("q") ?? "";
    if (query === current) return;
    const timer = setTimeout(() => setParam("q", query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query, params, setParam]);

  // Clears the narrowing filters and leaves the tab alone, so the counts above
  // keep describing the same set they always describe.
  const clearExtras = () => {
    const next = new URLSearchParams(params.toString());
    next.delete("priority");
    next.delete("owner");
    next.delete("q");
    setQuery("");
    const search = next.toString();
    router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
  };

  const box = "rounded-2xl border border-relay-hairline bg-relay-raised/50 p-1.5";

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-full">
        <MagnifyingGlass
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-relay-text-3"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search title, deal or company"
          aria-label="Search tasks"
          className="h-9 w-full rounded-xl border border-relay-hairline bg-relay-raised pl-9 pr-3 text-sm text-relay-text-1 placeholder:text-relay-text-3/70 outline-none transition-colors focus:border-relay-accent/60 focus:bg-relay-raised-hover"
        />
      </div>

      {/* the strip hugs its content instead of running the width of the page */}
      <div className="flex w-fit max-w-full flex-wrap items-center gap-1.5">
        <div className={cn(box, "flex items-center gap-1")}>
          {FILTERS.map((filter) => {
            const isActive = active === filter.key;
            return (
              <button
                key={filter.key}
                type="button"
                onClick={() => setParam("filter", filter.key === "all" ? "" : filter.key)}
                aria-pressed={isActive}
                className={cn(
                  "flex h-8 shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 text-[12.5px] font-medium transition-colors",
                  isActive
                    ? "bg-relay-raised-hover text-relay-text-1"
                    : "text-relay-text-2 hover:bg-relay-raised hover:text-relay-text-1",
                )}
              >
                {filter.label}
                <span className="grid size-[18px] place-items-center rounded-full bg-relay-raised-hover text-[10.5px] tabular-nums text-relay-text-2">
                  {counts[filter.countKey]}
                </span>
              </button>
            );
          })}
        </div>

        {/* the trigger already carries the app's field border, so it is used bare:
            a wrapper here reads as a box inside a box */}
        <FilterSelect
          ariaLabel="Priority"
          value={priority}
          onChange={(value) => setParam("priority", value)}
          options={PRIORITIES}
          className="h-[46px]! w-[142px] min-w-0 text-[12.5px]"
        />

        <FilterSelect
          ariaLabel="Owner"
          value={owner}
          onChange={(value) => setParam("owner", value)}
          options={[{ value: "", label: "Anyone" }, ...owners.map((user) => ({ value: user.id, label: user.name }))]}
          className="h-[46px]! w-[158px] min-w-0 text-[12.5px]"
        />

        {hasExtras ? (
          <button
            type="button"
            onClick={clearExtras}
            className="h-[46px] shrink-0 cursor-pointer rounded-2xl border border-relay-hairline px-3 text-[12.5px] font-medium text-relay-text-2 transition-colors hover:bg-relay-raised hover:text-relay-text-1"
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}
