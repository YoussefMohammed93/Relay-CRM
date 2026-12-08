"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { selectClass } from "@/components/ui/field";
import { FilterSelect } from "@/components/ui/filter-select";

export function DealsToolbar({
  owners,
  stages,
}: {
  owners: { id: string; name: string }[];
  stages: { id: string; name: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [query, setQuery] = React.useState(params.get("q") ?? "");

  const setParam = React.useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(params.toString());
      if (value) next.set(key, value);
      else next.delete(key);
      router.replace(next.toString() ? `${pathname}?${next.toString()}` : pathname, { scroll: false });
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
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:min-w-[220px] sm:flex-1">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search deal, company, contact"
          aria-label="Search deals"
          className={`${selectClass} w-full pl-9`}
        />
        <MagnifyingGlass
          size={15}
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-relay-text-3"
        />
      </div>

      <FilterSelect
        ariaLabel="Filter by owner"
        value={params.get("owner") ?? ""}
        onChange={(value) => setParam("owner", value)}
        className="flex-1 sm:flex-none sm:min-w-[150px]"
        options={[
          { value: "", label: "All owners" },
          ...owners.map((owner) => ({ value: owner.id, label: owner.name })),
        ]}
      />

      <FilterSelect
        ariaLabel="Filter by stage"
        value={params.get("stage") ?? ""}
        onChange={(value) => setParam("stage", value)}
        className="flex-1 sm:flex-none sm:min-w-[150px]"
        options={[
          { value: "", label: "All stages" },
          ...stages.map((stage) => ({ value: stage.id, label: stage.name })),
        ]}
      />

      <FilterSelect
        ariaLabel="Sort deals"
        value={params.get("sort") ?? "activity"}
        onChange={(value) => setParam("sort", value === "activity" ? "" : value)}
        className="w-full sm:w-auto sm:min-w-[150px]"
        options={[
          { value: "activity", label: "Last activity" },
          { value: "amount", label: "Amount" },
          { value: "close", label: "Close date" },
          { value: "name", label: "Name A-Z" },
        ]}
      />
    </div>
  );
}
