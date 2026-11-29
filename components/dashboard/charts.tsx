"use client"

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export type ChartDatum = { name: string; value: number; color?: string }

const PALETTE = [
  "#38bdf8",
  "#6366f1",
  "#f59e0b",
  "#10b981",
  "#f43f5e",
  "#94a3b8",
]

const tooltipStyle = {
  background: "var(--card)",
  color: "var(--foreground)",
  border: "1px solid var(--border)",
  borderRadius: "0.75rem",
  fontSize: "0.75rem",
  boxShadow: "0 12px 30px rgba(15,23,42,0.12)",
}

export function StatusBarChart({ data }: { data: ChartDatum[] }) {
  return (
    <div className="h-64 w-full" aria-label="Booking status chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border)"
            vertical={false}
          />
          <XAxis
            dataKey="name"
            tickLine={false}
            axisLine={false}
            interval={0}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <Tooltip
            cursor={{ fill: "var(--muted)", opacity: 0.4 }}
            contentStyle={tooltipStyle}
          />
          <Bar dataKey="value" radius={[7, 7, 3, 3]} maxBarSize={54}>
            {data.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={entry.color ?? PALETTE[index % PALETTE.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function StatusPieChart({ data }: { data: ChartDatum[] }) {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div className="h-56 w-full sm:w-1/2" aria-label="Approval status chart">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={48}
              outerRadius={78}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={entry.color ?? PALETTE[index % PALETTE.length]}
                />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="w-full space-y-2 sm:w-1/2">
        {data.map((entry, index) => (
          <li
            key={entry.name}
            className="flex items-center justify-between gap-3 rounded-lg bg-muted/40 px-3 py-2 text-sm"
          >
            <span className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{ background: entry.color ?? PALETTE[index % PALETTE.length] }}
                aria-hidden="true"
              />
              {entry.name}
            </span>
            <span className="font-semibold tabular-nums">{entry.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
