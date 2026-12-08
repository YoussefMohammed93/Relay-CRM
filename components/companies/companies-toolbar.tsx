"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { selectClass } from "@/components/ui/field";
import { FilterSelect } from "@/components/ui/filter-select";

export function CompaniesToolbar({
  owners,
  industries,
}: {
  owners: { id: string; name: string }[];
  industries: string[];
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
      // a filter or sort change starts a new result set, so it starts on page 1
      next.delete("page");
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [params, pathname, router],
  );

  // debounce the text box so typing does not fire a request per keystroke
  React.useEffect(() => {
    const current = params.get("q") ?? "";
    if (query === current) return;
    const timer = setTimeout(() => setParam("q", query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query, params, setParam]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative w-full sm:min-w-[220px] sm:flex-1">
        <MagnifyingGlass
          size={15}
          className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-relay-text-3"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, domain or industry"
          aria-label="Search companies"
          className={`${selectClass} w-full pl-9`}
        />
      </div>

      <FilterSelect
        ariaLabel="Filter by owner"
        value={params.get("owner") ?? ""}
        onChange={(value) => setParam("owner", value)}
        className="flex-1 sm:flex-none sm:min-w-[150px]"
        options={[{ value: "", label: "All owners" }, ...owners.map((o) => ({ value: o.id, label: o.name }))]}
      />

      <FilterSelect
        ariaLabel="Filter by industry"
        value={params.get("industry") ?? ""}
        onChange={(value) => setParam("industry", value)}
        className="flex-1 sm:flex-none sm:min-w-[150px]"
        options={[
          { value: "", label: "All industries" },
          ...industries.map((industry) => ({ value: industry, label: industry })),
        ]}
      />

      <FilterSelect
        ariaLabel="Sort"
        value={params.get("sort") ?? "name"}
        onChange={(value) => setParam("sort", value === "name" ? "" : value)}
        className="w-full sm:w-auto sm:min-w-[150px]"
        options={[
          { value: "name", label: "Name A-Z" },
          { value: "pipeline", label: "Pipeline" },
          { value: "activity", label: "Last activity" },
        ]}
      />
    </div>
  );
}
