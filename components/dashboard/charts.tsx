"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { formatMoney } from "@/lib/format";
import type { MonthPoint, StageSlice } from "@/lib/queries/dashboard";

/** One tooltip for every chart: the app's own surface, not Recharts' white box. */
function ChartTip({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number | string; color?: string }[];
  label?: string | number;
  currency: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="surface rounded-xl px-3 py-2 text-[12px] shadow-lg">
      <p className="mb-1 font-medium text-relay-text-1">{label}</p>
      {payload.map((entry) => (
        <p key={String(entry.name)} className="flex items-center gap-1.5 text-relay-text-2">
          <span className="size-2 rounded-full" style={{ background: entry.color }} />
          <span className="capitalize">{entry.name}</span>
          <span className="ml-auto font-medium tabular-nums text-relay-text-1">
            {formatMoney(Number(entry.value ?? 0), currency)}
          </span>
        </p>
      ))}
    </div>
  );
}

export function StageBars({ data, currency }: { data: StageSlice[]; currency: string }) {
  return (
    <div className="h-[248px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 12, bottom: 4, left: 4 }} barCategoryGap={10}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={96}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--relay-text-2)", fontSize: 11.5 }}
          />
          <Tooltip cursor={{ fill: "var(--relay-raised)" }} content={<ChartTip currency={currency} />} />
          <Bar dataKey="value" name="Open" radius={[6, 6, 6, 6]} maxBarSize={16} fill="var(--relay-accent)">
            {data.map((slice) => (
              <Cell key={slice.id} fill="var(--relay-accent)" />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ClosedTrend({ data, currency }: { data: MonthPoint[]; currency: string }) {
  return (
    <div className="h-[248px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="wonFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--relay-accent)" stopOpacity={0.45} />
              <stop offset="100%" stopColor="var(--relay-accent)" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="lostFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--relay-danger)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--relay-danger)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "var(--relay-text-3)", fontSize: 11.5 }} dy={4} />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={54}
            tick={{ fill: "var(--relay-text-3)", fontSize: 11 }}
            tickFormatter={(value: number) => formatMoney(value, currency).replace(/(\.\d+)?$/, "")}
          />
          <Tooltip content={<ChartTip currency={currency} />} />
          <Area type="monotone" dataKey="won" name="won" stroke="var(--relay-accent)" strokeWidth={2} fill="url(#wonFill)" />
          <Area type="monotone" dataKey="lost" name="lost" stroke="var(--relay-danger)" strokeWidth={2} fill="url(#lostFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function WinRateRing({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="relative h-[168px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={[{ name: "won", value: clamped }, { name: "lost", value: 100 - clamped }]}
            dataKey="value"
            innerRadius={54}
            outerRadius={72}
            startAngle={90}
            endAngle={-270}
            stroke="none"
            paddingAngle={2}
          >
            <Cell fill="var(--relay-accent)" />
            <Cell fill="var(--relay-raised-hover)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center">
          <p className="text-2xl font-semibold tabular-nums text-relay-text-1">{clamped}%</p>
          <p className="text-[11px] uppercase tracking-[0.12em] text-relay-text-3">won</p>
        </div>
      </div>
    </div>
  );
}
