const exactFormats = new Map<string, Intl.NumberFormat>();
const roundFormats = new Map<string, Intl.NumberFormat>();
const compactFormats = new Map<string, Intl.NumberFormat>();

function formatter(kind: "round" | "exact" | "compact", currency: string): Intl.NumberFormat {
  const store = kind === "exact" ? exactFormats : kind === "compact" ? compactFormats : roundFormats;
  const key = currency.toUpperCase();
  let format = store.get(key);
  if (!format) {
    format = new Intl.NumberFormat(
      "en-US",
      kind === "exact"
        ? { style: "currency", currency: key, minimumFractionDigits: 2, maximumFractionDigits: 2 }
        : kind === "compact"
          ? { style: "currency", currency: key, notation: "compact", maximumFractionDigits: 1 }
          : { style: "currency", currency: key, maximumFractionDigits: 0 },
    );
    store.set(key, format);
  }
  return format;
}

/**
 * Every amount in the app is shown in the workspace currency, set once in
 * Settings > Workspace. The numbers are the numbers: switching the currency
 * relabels them, it never converts them.
 */
export function formatMoney(value: number | string | null | undefined, currency = "USD"): string {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  return formatter("round", currency).format(Number.isFinite(n) ? n : 0);
}

export function formatMoneyExact(value: number | string | null | undefined, currency = "USD"): string {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  return formatter("exact", currency).format(Number.isFinite(n) ? n : 0);
}

export function formatCompact(value: number | string | null | undefined, currency = "USD"): string {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  return formatter("compact", currency).format(Number.isFinite(n) ? n : 0);
}

export function formatDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDay(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** "just now", "3h ago", "5d ago", then a date. */
export function timeAgo(value: Date | string | null | undefined, now = new Date()): string {
  if (!value) return "—";
  const d = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return "—";
  const diff = now.getTime() - d.getTime();
  const mins = Math.round(diff / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDay(d);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* Each tone carries a light and a dark foreground, so an avatar keeps its
   identity in both themes instead of washing out on a pale card. */
const TONES: Record<string, string> = {
  slate: "bg-slate-500/20 text-slate-700 ring-slate-500/30 dark:text-slate-200 dark:ring-slate-400/30",
  blue: "bg-sky-500/20 text-sky-700 ring-sky-500/30 dark:text-sky-200 dark:ring-sky-400/30",
  violet: "bg-violet-500/20 text-violet-700 ring-violet-500/30 dark:text-violet-200 dark:ring-violet-400/30",
  amber: "bg-amber-500/25 text-amber-800 ring-amber-500/35 dark:text-amber-200 dark:ring-amber-400/30",
  emerald: "bg-emerald-500/20 text-emerald-700 ring-emerald-500/30 dark:text-emerald-200 dark:ring-emerald-400/30",
  rose: "bg-rose-500/20 text-rose-700 ring-rose-500/30 dark:text-rose-200 dark:ring-rose-400/30",
};

export function avatarTone(color: string | null | undefined): string {
  return TONES[color ?? "slate"] ?? TONES.slate;
}
