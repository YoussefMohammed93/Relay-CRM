"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import type { TaskCounts, TaskFilter } from "@/lib/queries/task";

const FILTERS: { key: TaskFilter; label: string; countKey: keyof TaskCounts }[] = [
  { key: "all", label: "All", countKey: "all" },
  { key: "mine", label: "My tasks", countKey: "mine" },
  { key: "overdue", label: "Overdue", countKey: "overdue" },
  { key: "done", label: "Done", countKey: "done" },
];

export function TasksToolbar({ counts }: { counts: TaskCounts }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [query, setQuery] = React.useState(params.get("q") ?? "");
  const active = (params.get("filter") as TaskFilter) ?? "all";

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

      <div className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-relay-hairline bg-relay-raised/50 p-1.5">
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
                  ? "bg-relay-raised-hover text-white"
                  : "text-relay-text-2 hover:bg-relay-raised hover:text-white",
              )}
            >
              {filter.label}
              <span className="grid size-[18px] place-items-center rounded-full bg-white/10 text-[10.5px] tabular-nums text-relay-text-2">
                {counts[filter.countKey]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
