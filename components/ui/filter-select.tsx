"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { menuSurface, selectTriggerClass } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export type SelectOption = { value: string; label: string };

/** Base UI's Select needs a real value, so "no filter" travels as a sentinel. */
const EMPTY = "__all";

export function FilterSelect({
  value,
  onChange,
  options,
  ariaLabel,
  className,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  className?: string;
  disabled?: boolean;
}) {
  const items = options.map((option) => ({
    value: option.value === "" ? EMPTY : option.value,
    label: option.label,
  }));
  const current = value === "" ? EMPTY : value;

  return (
    <Select
      items={items}
      value={current}
      disabled={disabled}
      onValueChange={(next) => onChange(String(next) === EMPTY ? "" : String(next))}
    >
      <SelectTrigger aria-label={ariaLabel} className={cn(selectTriggerClass, "w-auto min-w-[130px]", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="border border-relay-card-border p-1" style={menuSurface}>
        {items.map((item) => (
          <SelectItem
            key={item.value}
            value={item.value}
            className="text-[13px] text-relay-text-2 focus:bg-relay-raised-hover focus:text-relay-text-1 data-highlighted:bg-relay-raised-hover data-highlighted:text-relay-text-1"
          >
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
