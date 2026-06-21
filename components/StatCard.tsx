"use client";
import { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const colorMap = {
  red:    { bg: "bg-red-50", icon: "text-red-600 bg-red-100", border: "border-red-200", text: "text-red-600" },
  orange: { bg: "bg-orange-50", icon: "text-orange-600 bg-orange-100", border: "border-orange-200", text: "text-orange-600" },
  yellow: { bg: "bg-yellow-50", icon: "text-yellow-700 bg-yellow-100", border: "border-yellow-200", text: "text-yellow-700" },
  green:  { bg: "bg-green-50", icon: "text-green-600 bg-green-100", border: "border-green-200", text: "text-green-600" },
  blue:   { bg: "bg-blue-50", icon: "text-blue-600 bg-blue-100", border: "border-blue-200", text: "text-blue-600" },
  purple: { bg: "bg-purple-50", icon: "text-purple-600 bg-purple-100", border: "border-purple-200", text: "text-purple-600" },
  indigo: { bg: "bg-indigo-50", icon: "text-indigo-600 bg-indigo-100", border: "border-indigo-200", text: "text-indigo-600" },
  cyan:   { bg: "bg-cyan-50", icon: "text-cyan-600 bg-cyan-100", border: "border-cyan-200", text: "text-cyan-600" },
};

interface Props {
  title: string;
  value: number;
  icon: LucideIcon;
  color: keyof typeof colorMap;
  trend?: string;
  href?: string;
}

export default function StatCard({ title, value, icon: Icon, color, trend, href }: Props) {
  const c = colorMap[color];
  const Wrapper = href ? Link : "div";

  return (
    <Wrapper
      href={(href as string) || "#"}
      className={cn(
        "stat-card block transition-all duration-200 cursor-pointer rounded-lg bg-white",
        c.border
      )}
    >
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs text-[#6B7280] font-bold uppercase tracking-widest">{title}</p>
          <p className="text-3xl font-extrabold text-[#111827] mt-1.5 tabular-nums">
            {value.toLocaleString()}
          </p>
          {trend && (
            <p className={cn("text-xs mt-1.5 font-bold", c.text)}>{trend}</p>
          )}
        </div>
        <div className={cn("p-2.5 rounded-lg", c.icon)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </Wrapper>
  );
}
