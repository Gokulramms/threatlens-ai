"use client";
// components/charts/SeverityChart.tsx

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = {
  CRITICAL: "#ef4444",
  HIGH:     "#f97316",
  MEDIUM:   "#eab308",
  LOW:      "#22c55e",
  UNKNOWN:  "#64748b",
};

const LABEL_COLORS = {
  CRITICAL: "#f87171",
  HIGH:     "#fb923c",
  MEDIUM:   "#facc15",
  LOW:      "#4ade80",
  UNKNOWN:  "#94a3b8",
};

interface Props {
  data: { severity: string; count: number }[];
  loading?: boolean;
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { severity: string } }> }) => {
  if (active && payload && payload.length) {
    const { severity, ...item } = payload[0].payload as { severity: string; count: number };
    return (
      <div className="glass-card px-3 py-2">
        <p className="text-xs font-semibold" style={{ color: LABEL_COLORS[severity as keyof typeof LABEL_COLORS] || "#94a3b8" }}>
          {severity}
        </p>
        <p className="text-white font-bold">{payload[0].value} articles</p>
      </div>
    );
  }
  return null;
};

export default function SeverityChart({ data, loading }: Props) {
  const chartData = data.map((d) => ({ ...d, fill: COLORS[d.severity as keyof typeof COLORS] || COLORS.UNKNOWN }));
  
  if (loading) return <div className="glass-card p-5 h-64 skeleton" />;

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-slate-300 mb-4">Severity Distribution (7d)</h3>
      {chartData.length === 0 ? (
        <div className="h-48 flex items-center justify-center">
          <p className="text-slate-500 text-sm">No data yet — trigger an ingest to populate</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={75}
              paddingAngle={3}
              dataKey="count"
            >
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.fill}
                  stroke="rgba(15, 23, 42, 0.8)"
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              formatter={(value) => (
                <span className="text-xs text-slate-400">{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
