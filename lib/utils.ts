// lib/utils.ts - Shared utility functions

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeAgo(date: string | Date): string {
  const now = new Date();
  const past = new Date(date);
  const diffMs = now.getTime() - past.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(date);
}

export function severityColor(severity: string): string {
  switch (severity?.toUpperCase()) {
    case "CRITICAL": return "text-red-400";
    case "HIGH": return "text-orange-400";
    case "MEDIUM": return "text-yellow-400";
    case "LOW": return "text-green-400";
    default: return "text-gray-400";
  }
}

export function severityBg(severity: string): string {
  switch (severity?.toUpperCase()) {
    case "CRITICAL": return "bg-red-500/20 text-red-400 border-red-500/30";
    case "HIGH": return "bg-orange-500/20 text-orange-400 border-orange-500/30";
    case "MEDIUM": return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    case "LOW": return "bg-green-500/20 text-green-400 border-green-500/30";
    default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
  }
}

export function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    "Ransomware": "bg-red-500/20 text-red-300 border-red-500/30",
    "Phishing": "bg-orange-500/20 text-orange-300 border-orange-500/30",
    "Malware": "bg-purple-500/20 text-purple-300 border-purple-500/30",
    "Data Breach": "bg-pink-500/20 text-pink-300 border-pink-500/30",
    "APT": "bg-blue-500/20 text-blue-300 border-blue-500/30",
    "Cloud Attack": "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
    "Insider Threat": "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    "Supply Chain": "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
    "Zero-Day": "bg-rose-500/20 text-rose-300 border-rose-500/30",
    "Vulnerability": "bg-amber-500/20 text-amber-300 border-amber-500/30",
  };
  return colors[category] || "bg-gray-500/20 text-gray-300 border-gray-500/30";
}

export function truncate(str: string, maxLen: number): string {
  if (!str) return "";
  return str.length > maxLen ? str.slice(0, maxLen) + "..." : str;
}

export function parseJsonField<T>(field: string | null | undefined, fallback: T): T {
  if (!field) return fallback;
  try {
    return JSON.parse(field) as T;
  } catch {
    return fallback;
  }
}

export function cvssColor(score: number | null): string {
  if (score === null || score === undefined) return "text-gray-400";
  if (score >= 9.0) return "text-red-400";
  if (score >= 7.0) return "text-orange-400";
  if (score >= 4.0) return "text-yellow-400";
  return "text-green-400";
}

export function cvssLabel(score: number | null): string {
  if (score === null || score === undefined) return "Unknown";
  if (score >= 9.0) return "Critical";
  if (score >= 7.0) return "High";
  if (score >= 4.0) return "Medium";
  return "Low";
}

export const SOURCE_LOGOS: Record<string, string> = {
  "The Hacker News": "🔴",
  "Krebs on Security": "🔐",
  "Dark Reading": "🌑",
  "CyberScoop": "📡",
  "BleepingComputer": "💻",
  "SANS ISC": "🛡️",
  "Microsoft Security": "🪟",
  "Google Cloud Security": "☁️",
  "Palo Alto Unit 42": "🦁",
  "CrowdStrike": "🦅",
  "Cisco Talos": "🔷",
  "CISA": "🇺🇸",
  "NIST NVD": "📊",
};
