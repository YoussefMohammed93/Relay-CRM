"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { selectClass } from "@/components/ui/field";
import { FilterSelect } from "@/components/ui/filter-select";

const SOURCE_LABEL: Record<string, string> = {
  INBOUND: "Inbound",
  REFERRAL: "Referral",
  OUTBOUND: "Outbound",
  EVENT: "Event",
  OTHER: "Other",
};

export function ContactsToolbar({
  owners,
  companies,
}: {
  owners: { id: string; name: string }[];
  companies: { id: string; name: string }[];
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
          placeholder="Search name, email, company"
          aria-label="Search contacts"
          className={`${selectClass} w-full pl-9`}
        />
      </div>

      <FilterSelect
        ariaLabel="Filter by owner"
        value={params.get("owner") ?? ""}
        onChange={(value) => setParam("owner", value)}
        className="flex-1 sm:flex-none sm:min-w-[150px]"
        options={[{ value: "", label: "All owners" }, ...owners.map((owner) => ({ value: owner.id, label: owner.name }))]}
      />

      <FilterSelect
        ariaLabel="Filter by company"
        value={params.get("company") ?? ""}
        onChange={(value) => setParam("company", value)}
        className="flex-1 sm:flex-none sm:min-w-[150px]"
        options={[
          { value: "", label: "All companies" },
          ...companies.map((company) => ({ value: company.id, label: company.name })),
        ]}
      />

      <FilterSelect
        ariaLabel="Filter by source"
        value={params.get("source") ?? ""}
        onChange={(value) => setParam("source", value)}
        className="flex-1 sm:flex-none sm:min-w-[150px]"
        options={[
          { value: "", label: "Any source" },
          ...Object.entries(SOURCE_LABEL).map(([value, label]) => ({ value, label })),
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
