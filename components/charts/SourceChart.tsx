"use client";
// components/charts/SourceChart.tsx

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

interface Props {
  data: { source: string; count: number }[];
  loading?: boolean;
}

export default function SourceChart({ data, loading }: Props) {
  if (loading) return <div className="glass-card p-5 h-64 skeleton" />;

  const sorted = [...data].sort((a, b) => b.count - a.count).slice(0, 8);

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Top Sources</h3>
      {sorted.length === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <p className="text-slate-500 text-sm">No source data yet</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={sorted} layout="vertical" margin={{ left: 0, right: 16 }}>
            <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="source"
              tick={{ fontSize: 9, fill: "#94a3b8" }}
              width={100}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: string) => v.length > 15 ? v.slice(0, 14) + "…" : v}
            />
            <Tooltip
              cursor={{ fill: "rgba(59,130,246,0.05)" }}
              contentStyle={{
                background: "rgba(15,23,42,0.95)",
                border: "1px solid rgba(51,65,85,0.8)",
                borderRadius: "8px",
              }}
              labelStyle={{ color: "#94a3b8", fontSize: 11 }}
              itemStyle={{ color: "#fff" }}
            />
            <Bar dataKey="count" fill="#3b82f6" fillOpacity={0.7} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
