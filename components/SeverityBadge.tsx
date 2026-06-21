"use client";
// components/SeverityBadge.tsx

import { cn } from "@/lib/utils";
import { AlertTriangle, AlertCircle, Info, CheckCircle } from "lucide-react";

interface Props {
  severity: string;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}

const configs = {
  CRITICAL: {
    className: "badge-critical",
    icon: AlertTriangle,
    label: "Critical",
    dot: "bg-red-500",
  },
  HIGH: {
    className: "badge-high",
    icon: AlertCircle,
    label: "High",
    dot: "bg-orange-500",
  },
  MEDIUM: {
    className: "badge-medium",
    icon: Info,
    label: "Medium",
    dot: "bg-yellow-500",
  },
  LOW: {
    className: "badge-low",
    icon: CheckCircle,
    label: "Low",
    dot: "bg-green-500",
  },
  UNKNOWN: {
    className: "badge-unknown",
    icon: Info,
    label: "Unknown",
    dot: "bg-gray-500",
  },
};

export default function SeverityBadge({ severity, size = "md", showIcon = false }: Props) {
  const config = configs[severity?.toUpperCase() as keyof typeof configs] || configs.UNKNOWN;
  const Icon = config.icon;

  return (
    <span className={cn(config.className, size === "lg" && "px-3 py-1 text-sm")}>
      {showIcon && <Icon className="w-3 h-3" />}
      <span className={cn("w-1.5 h-1.5 rounded-full", config.dot)} />
      {config.label}
    </span>
  );
}
