"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { selectClass } from "@/components/ui/field";

export function DealsToolbar({
  owners,
  companies,
  stages,
}: {
  owners: { id: string; name: string }[];
  companies: { id: string; name: string }[];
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
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-relay-text-3"
        />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search deal, company or contact"
          aria-label="Search deals"
          className={`${selectClass} w-full pl-9`}
        />
      </div>

      <select
        aria-label="Filter by owner"
        className={`${selectClass} flex-1 sm:flex-none sm:w-auto sm:min-w-[140px]`}
        value={params.get("owner") ?? ""}
        onChange={(event) => setParam("owner", event.target.value)}
      >
        <option value="">All owners</option>
        {owners.map((owner) => (
          <option key={owner.id} value={owner.id}>
            {owner.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by company"
        className={`${selectClass} flex-1 sm:flex-none sm:w-auto sm:min-w-[150px]`}
        value={params.get("company") ?? ""}
        onChange={(event) => setParam("company", event.target.value)}
      >
        <option value="">All companies</option>
        {companies.map((company) => (
          <option key={company.id} value={company.id}>
            {company.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by stage"
        className={`${selectClass} flex-1 sm:flex-none sm:w-auto sm:min-w-[140px]`}
        value={params.get("stage") ?? ""}
        onChange={(event) => setParam("stage", event.target.value)}
      >
        <option value="">Every stage</option>
        {stages.map((stage) => (
          <option key={stage.id} value={stage.id}>
            {stage.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by status"
        className={`${selectClass} flex-1 sm:flex-none sm:w-auto sm:min-w-[120px]`}
        value={params.get("status") ?? ""}
        onChange={(event) => setParam("status", event.target.value)}
      >
        <option value="">Open and closed</option>
        <option value="OPEN">Open</option>
        <option value="WON">Won</option>
        <option value="LOST">Lost</option>
      </select>

      <select
        aria-label="Sort"
        className={`${selectClass} w-auto min-w-[130px]`}
        value={params.get("sort") ?? "activity"}
        onChange={(event) => setParam("sort", event.target.value === "activity" ? "" : event.target.value)}
      >
        <option value="activity">Last activity</option>
        <option value="amount">Amount</option>
        <option value="close">Close date</option>
        <option value="name">Name A-Z</option>
      </select>
    </div>
  );
}
