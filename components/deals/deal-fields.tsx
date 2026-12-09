"use client";

import * as React from "react";

import { DatePicker } from "@/components/ui/date-picker";
import { Field, inputClass } from "@/components/ui/field";

/**
 * The three fields that describe a deal's money and timing, in one place and
 * one shape: name, amount and close date. The new-deal dialog, the edit dialog
 * and anything else that asks for a deal use these, so the label, the height,
 * the tabular figures and the calendar never drift apart again.
 */

export function DealNameField({
  error,
  ...props
}: { error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label="Deal name" htmlFor={props.id} error={error}>
      <input
        className={`${inputClass} w-full`}
        placeholder="Helios fleet tracking renewal"
        aria-invalid={Boolean(error)}
        {...props}
      />
    </Field>
  );
}

export function DealAmountField({
  error,
  currency,
  ...props
}: { error?: string; currency: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Field label={`Amount (${currency})`} htmlFor={props.id} error={error}>
      <div className="relative">
        <input
          inputMode="decimal"
          className={`${inputClass} w-full pr-14 text-right tabular-nums`}
          placeholder="24,000"
          aria-invalid={Boolean(error)}
          {...props}
        />
        <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-[11.5px] font-medium uppercase tracking-[0.06em] text-relay-text-3">
          {currency}
        </span>
      </div>
    </Field>
  );
}

export function DealCloseDateField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <Field label="Close date" htmlFor="deal-close" error={error} hint="Optional">
      <DatePicker id="deal-close" value={value} onChange={onChange} ariaLabel="Close date" />
    </Field>
  );
}
