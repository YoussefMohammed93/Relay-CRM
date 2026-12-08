"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { MagnifyingGlass } from "@phosphor-icons/react";

import { searchWorkspace, type SearchHit } from "@/lib/actions/search";
import { popupSurface } from "@/components/ui/field";

const GROUPS: SearchHit["group"][] = ["Companies", "Contacts", "Deals"];

export function GlobalSearch() {
  const router = useRouter();
  const [term, setTerm] = React.useState("");
  const [hits, setHits] = React.useState<SearchHit[]>([]);
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const [loading, setLoading] = React.useState(false);
  const wrap = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);

  // Cmd/Ctrl+K focuses the box from anywhere in the app
  React.useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    function onDown(event: MouseEvent) {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  React.useEffect(() => {
    const query = term.trim();
    if (query.length < 2) {
      setHits([]);
      setLoading(false);
      setOpen(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const results = await searchWorkspace(query);
        setHits(results);
        setActive(0);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(timer);
  }, [term]);

  function go(hit: SearchHit | undefined) {
    if (!hit) return;
    setOpen(false);
    setTerm("");
    input.current?.blur();
    router.push(hit.href);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      input.current?.blur();
      return;
    }
    if (!open || hits.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (index + 1) % hits.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + hits.length) % hits.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(hits[active]);
    }
  }

  const showPanel = open && term.trim().length >= 2;

  return (
    <div ref={wrap} className="relative min-w-0 flex-1 max-w-[520px]">
      <MagnifyingGlass
        size={15}
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-relay-text-3"
      />
      <input
        ref={input}
        value={term}
        onChange={(event) => setTerm(event.target.value)}
        onFocus={() => term.trim().length >= 2 && setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-expanded={showPanel}
        aria-controls="global-search-results"
        aria-autocomplete="list"
        aria-label="Search companies, contacts and deals"
        placeholder="Search…"
        className="h-9 w-full rounded-xl border border-relay-hairline bg-relay-raised pl-9 pr-14 text-sm text-relay-text-1 outline-none transition-colors placeholder:text-relay-text-3/70 focus:border-relay-accent/60 focus:bg-relay-raised-hover"
      />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-baseline gap-[3px] rounded-md border border-relay-hairline px-1.5 py-[3px] text-relay-text-3 sm:inline-flex">
        <span className="text-[10px] leading-none">⌘</span>
        <span className="text-[11.5px] font-medium leading-none">K</span>
      </kbd>

      {showPanel ? (
        <div
          id="global-search-results"
          role="listbox"
          className="absolute left-0 right-0 top-11 z-50 max-h-[60vh] overflow-y-auto rounded-2xl border p-1.5 text-relay-text-1 shadow-2xl"
          style={popupSurface}
        >
          {loading && hits.length === 0 ? (
            <p className="px-3 py-3 text-[12.5px] text-relay-text-3">Searching…</p>
          ) : hits.length === 0 ? (
            <p className="px-3 py-3 text-[12.5px] text-relay-text-3">
              Nothing matches “{term.trim()}”.
            </p>
          ) : (
            GROUPS.map((group) => {
              const rows = hits.filter((hit) => hit.group === group);
              if (rows.length === 0) return null;
              return (
                <div key={group} className="mb-1 last:mb-0">
                  <p className="px-2 py-1 text-[10px] uppercase tracking-[0.14em] text-relay-text-3">
                    {group}
                  </p>
                  {rows.map((hit) => {
                    const index = hits.indexOf(hit);
                    return (
                      <button
                        key={`${hit.group}-${hit.id}`}
                        type="button"
                        role="option"
                        aria-selected={index === active}
                        onMouseEnter={() => setActive(index)}
                        onClick={() => go(hit)}
                        className={`flex w-full items-baseline justify-between gap-3 rounded-xl px-2 py-1.5 text-left transition-colors ${
                          index === active ? "bg-relay-raised-hover" : ""
                        }`}
                      >
                        <span className="truncate text-[13px] text-relay-text-1">{hit.label}</span>
                        <span className="shrink-0 text-[11px] text-relay-text-3">{hit.meta}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
