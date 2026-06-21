"use client";
// components/charts/CategoryChart.tsx

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const CATEGORY_COLORS: Record<string, string> = {
  "Ransomware":    "#ef4444",
  "Phishing":      "#f97316",
  "Malware":       "#a855f7",
  "Data Breach":   "#ec4899",
  "APT":           "#3b82f6",
  "Cloud Attack":  "#06b6d4",
  "Zero-Day":      "#f43f5e",
  "Vulnerability": "#f59e0b",
  "Supply Chain":  "#6366f1",
  "Insider Threat":"#eab308",
  "General":       "#64748b",
};

interface Props {
  data: { category: string; count: number }[];
  loading?: boolean;
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: { category: string; count: number } }> }) => {
  if (active && payload?.length) {
    const { category, count } = payload[0].payload;
    return (
      <div className="glass-card px-3 py-2">
        <p className="text-xs text-slate-400">{category}</p>
        <p className="text-white font-bold">{count} articles</p>
      </div>
    );
  }
  return null;
};

export default function CategoryChart({ data, loading }: Props) {
  if (loading) return <div className="glass-card p-5 h-64 skeleton" />;

  const sorted = [...data].sort((a, b) => b.count - a.count).slice(0, 8);

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Threat Categories (7d)</h3>
      {sorted.length === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <p className="text-slate-500 text-sm">No categorized threats yet</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={sorted} layout="vertical" margin={{ left: 0, right: 16 }}>
            <XAxis type="number" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="category"
              tick={{ fontSize: 10, fill: "#94a3b8" }}
              width={90}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(59,130,246,0.05)" }} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {sorted.map((entry, index) => (
                <Cell
                  key={index}
                  fill={CATEGORY_COLORS[entry.category] || "#64748b"}
                  fillOpacity={0.8}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
