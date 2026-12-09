"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { CalendarBlank } from "@phosphor-icons/react";

import { inputClass, popupSurface } from "@/components/ui/field";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Local calendar date as yyyy-mm-dd, the shape the actions already take. */
function toISO(date: Date) {
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

const CALENDAR_STYLE = {
  ...popupSurface,
  "--rdp-accent-color": "var(--relay-accent)",
  "--rdp-accent-background-color": "rgba(91,141,255,0.18)",
  "--rdp-day-height": "34px",
  "--rdp-day-width": "34px",
  "--rdp-day_button-border-radius": "10px",
  "--rdp-today-color": "var(--relay-accent)",
  "--rdp-outside-opacity": "0.35",
  "--rdp-nav-height": "2rem",
  "--rdp-months-gap": "0",
} as React.CSSProperties;

/**
 * A date field that matches the other controls: the value reads like the rest
 * of the form, and the calendar is the DayPicker already in the stack, in the
 * palette rather than the browser's own light-themed widget.
 */
export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "No date",
  ariaLabel,
  className,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const selected = React.useMemo(() => (value ? new Date(`${value}T12:00:00`) : undefined), [value]);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(inputClass, "flex h-9 w-full items-center justify-between gap-2 text-left", className)}
      >
        <span className={cn("truncate", selected ? "text-relay-text-1" : "text-relay-text-3/80")}>
          {selected ? formatDay(selected) : placeholder}
        </span>
        <CalendarBlank size={15} className="shrink-0 text-relay-text-3" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className="z-50">
          <Popover.Popup
            className="rounded-2xl border border-relay-card-border p-2 text-relay-text-1 outline-none"
            style={popupSurface}
          >
            <DayPicker
              style={CALENDAR_STYLE}
              mode="single"
              selected={selected}
              defaultMonth={selected}
              showOutsideDays
              onSelect={(next) => {
                onChange(next ? toISO(next) : "");
                setOpen(false);
              }}
            />
            <div className="mt-1 flex items-center justify-between border-t border-relay-hairline-soft px-1 pt-2">
              <span className="text-[11px] text-relay-text-3">{selected ? formatDay(selected) : "No date"}</span>
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="cursor-pointer rounded-lg px-2 py-1 text-[11.5px] text-relay-text-2 transition-colors hover:bg-relay-raised-hover hover:text-relay-text-1"
              >
                Clear
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
