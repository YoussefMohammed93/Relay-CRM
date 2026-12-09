import { cn } from "@/lib/utils";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-[12px] font-medium text-relay-text-2">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-[11.5px] text-relay-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[11.5px] text-relay-text-3">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClass =
  "h-9 w-full rounded-xl border border-relay-hairline bg-relay-field-bg px-3 text-sm text-relay-text-1 placeholder:text-relay-text-3/70 outline-none transition-colors focus:border-relay-accent/60 focus:bg-relay-field-bg-hover aria-[invalid=true]:border-relay-danger/60 disabled:opacity-60";

export const selectClass =
  "h-9 appearance-none rounded-xl border border-relay-hairline bg-relay-field-bg px-3 pr-8 text-sm text-relay-text-1 outline-none transition-colors focus:border-relay-accent/60 aria-[invalid=true]:border-relay-danger/60 disabled:opacity-60";

/** A secondary button: outlined, readable, never a black slab that flips to white. */
export const secondaryButtonClass =
  "border-relay-hairline bg-relay-raised text-relay-text-1 hover:border-relay-hairline hover:bg-relay-raised-hover hover:text-relay-text-1";

/** The one destructive action: a solid red plate with white type in both
 *  themes, so the confirm button never reads as black-on-red in light mode. */
export const dangerButtonClass =
  "border-transparent bg-relay-danger-strong text-white hover:bg-relay-danger-strong/90 hover:text-white focus-visible:ring-relay-danger/40";

/** One tab treatment across the app: real padding, readable label, clear active state. */
export const tabsListClass =
  "inline-flex h-auto w-fit items-center gap-1 rounded-2xl border border-relay-hairline bg-relay-raised/50 p-2";

export const tabsTriggerClass =
  "h-10 gap-2 rounded-xl px-4 text-[13px] font-medium text-relay-text-2 transition-colors data-active:bg-relay-tab-active-bg data-active:text-relay-text-1";

/** The count that sits inside a tab. */
export const tabBadgeClass =
  "grid size-[18px] place-items-center rounded-full bg-relay-raised-hover text-[10.5px] font-medium tabular-nums text-relay-text-2 sm:size-5 sm:text-[11px]";

/** The trigger for the real Select component, matched to the inputs. */
export const selectTriggerClass =
  "h-9 w-full justify-between rounded-xl border border-relay-hairline bg-relay-field-bg px-3 text-sm text-relay-text-1 hover:border-relay-card-border focus-visible:border-relay-accent/60 focus-visible:ring-0";

/** Menus and selects float over the page, so they take the app's glass recipe
 *  rather than a solid slab. */
export const menuSurface: React.CSSProperties = {
  background: "var(--relay-tint)",
  backdropFilter: "var(--relay-blur)",
  WebkitBackdropFilter: "var(--relay-blur)",
  borderColor: "var(--relay-card-border)",
};

/** Dialogs stay the deepest surface in the app: a form you are filling in needs
 *  to be readable, so it is glass with a heavy tint rather than clear glass. */
export const popupSurface: React.CSSProperties = {
  background: "var(--relay-popup-surface)",
  backdropFilter: "blur(28px) saturate(140%)",
  WebkitBackdropFilter: "blur(28px) saturate(140%)",
  borderColor: "var(--relay-popup-border)",
};
