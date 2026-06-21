"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Home, LayoutDashboard, Shield, FileWarning, Users, Target, Search,
  Newspaper, FileText, MessageSquare, ShieldCheck, Radio,
  AlertTriangle, ChevronRight, ChevronLeft, Activity
} from "lucide-react";

const navItems = [
  { href: "/home",      icon: Home,            label: "Home",            badge: null },
  { href: "/dashboard", icon: LayoutDashboard, label: "Overview",      badge: null },
  { href: "/threats",   icon: Shield,          label: "Active Threats",  badge: "hot" },
  { href: "/cert-in",   icon: AlertTriangle,   label: "CERT-In Advisories", badge: null },
  { href: "/mitre",     icon: Target,          label: "ATT&CK Matrix",   badge: null },
  { href: "/iocs",      icon: Search,          label: "IOC Browser",     badge: null },
  { href: "/news",      icon: Newspaper,       label: "Verified Intel",  badge: null },
  { href: "/reports",   icon: FileText,        label: "Reports",         badge: null },
  { href: "/chat",      icon: MessageSquare,   label: "AI Analyst",      badge: "ai" },
];

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-full bg-[#F8F9FA] border-r border-[#E5E7EB] z-45 flex flex-col shadow-[2px_0_10px_rgba(0,0,0,0.02)] transition-all duration-300",
      isCollapsed ? "w-16" : "w-64"
    )}>
      {/* Sidebar Toggle Button */}
      <button 
        onClick={onToggle}
        className="absolute -right-3 top-6 z-50 flex items-center justify-center w-6 h-6 bg-white border border-slate-200 rounded-full shadow-sm hover:bg-slate-50 text-slate-700 transition-all duration-300"
        title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {isCollapsed ? (
          <ChevronRight className="w-3.5 h-3.5" />
        ) : (
          <ChevronLeft className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Logo */}
      <div className={cn("flex items-center gap-3 px-5 py-5 border-b border-[#E5E7EB] bg-white", isCollapsed && "justify-center px-0")}>
        <div className="relative flex-shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#C1121F] flex items-center justify-center shadow-sm">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
        </div>
        {!isCollapsed && (
          <div className="animate-fade-in truncate">
            <div className="font-bold text-base text-[#111827] leading-tight tracking-tight">Sigmoid Analytics</div>
            <div className="text-[10px] text-[#C1121F] font-bold uppercase tracking-widest">Enterprise</div>
          </div>
        )}
      </div>

      {/* Live indicator */}
      <div className={cn(
        "mx-4 mt-4 mb-2 flex items-center gap-2 transition-all duration-300",
        isCollapsed 
          ? "mx-auto justify-center w-8 h-8 rounded-full bg-[#16A34A]/10 border border-[#16A34A]/20" 
          : "px-3 py-2 rounded-lg bg-[#16A34A]/10 border border-[#16A34A]/20"
      )}>
        <div className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse flex-shrink-0" />
        {!isCollapsed && <span className="text-xs text-[#16A34A] font-bold tracking-wide animate-fade-in">VALIDATED FEED</span>}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto no-scrollbar">
        <div className={cn("px-3 py-3 mt-1", isCollapsed && "text-center px-0")}>
          {isCollapsed ? (
            <span className="text-[9px] font-bold text-[#6B7280]">INTEL</span>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] animate-fade-in">
              Intelligence
            </span>
          )}
        </div>
        {navItems.slice(0, 6).map((item) => (
          <NavItem 
            key={item.href} 
            {...item} 
            isActive={pathname === item.href || pathname.startsWith(item.href + "/")} 
            isCollapsed={isCollapsed}
          />
        ))}
        
        <div className={cn("px-3 py-3 mt-4 border-t border-[#E5E7EB]", isCollapsed && "text-center px-0")}>
          {isCollapsed ? (
            <span className="text-[9px] font-bold text-[#6B7280]">TOOLS</span>
          ) : (
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6B7280] animate-fade-in">
              Analysis & Tools
            </span>
          )}
        </div>
        {navItems.slice(6).map((item) => (
          <NavItem 
            key={item.href} 
            {...item} 
            isActive={pathname === item.href || pathname.startsWith(item.href + "/")} 
            isCollapsed={isCollapsed}
          />
        ))}
      </nav>

      {/* Status footer */}
      <div className={cn("p-4 border-t border-[#E5E7EB] bg-white", isCollapsed && "p-2")}>
        {!isCollapsed ? (
          <div className="px-3 py-2.5 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] animate-fade-in">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-[#4B5563] font-medium flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-[#C1121F]" />
                Data Pipeline
              </span>
              <span className="text-[10px] text-[#16A34A] font-bold">STRICT</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <div className="flex-1 h-1.5 bg-[#E5E7EB] rounded-full overflow-hidden">
                <div className="h-full w-full bg-[#C1121F] rounded-full" />
              </div>
              <span className="text-[10px] text-[#6B7280] font-medium">14/14 Sources</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center py-2" title="Data Pipeline: STRICT (14/14 Sources)">
            <Radio className="w-5 h-5 text-[#16A34A] animate-pulse" />
          </div>
        )}
        
        {/* User info */}
        <div className={cn("mt-4 flex items-center gap-3 px-1", isCollapsed && "justify-center mt-2 px-0")}>
          <div className="w-8 h-8 rounded-full bg-[#111827] flex items-center justify-center text-xs font-bold text-white flex-shrink-0 shadow-sm" title="Lead Analyst (Tier 3 / Admin)">
            SOC
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0 animate-fade-in">
              <div className="text-xs font-bold text-[#111827] truncate">Lead Analyst</div>
              <div className="text-[10px] text-[#6B7280] font-medium">Tier 3 / Admin</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

function NavItem({
  href,
  icon: Icon,
  label,
  badge,
  isActive,
  isCollapsed,
}: {
  href: string;
  icon: React.ElementType;
  label: string;
  badge: string | null;
  isActive: boolean;
  isCollapsed: boolean;
}) {
  return (
    <Link href={href} className={cn(
      "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 group relative",
      isActive ? "bg-white text-[#C1121F] border border-[#E5E7EB] shadow-sm" : "text-[#4B5563] hover:bg-white hover:text-[#111827]",
      isCollapsed && "justify-center px-0"
    )}
    title={isCollapsed ? label : undefined}
    >
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-[#C1121F] rounded-r-md" />
      )}
      <Icon className={cn("w-4 h-4 flex-shrink-0 transition-colors", isActive ? "text-[#C1121F]" : "text-[#6B7280] group-hover:text-[#111827]")} />
      {!isCollapsed && <span className="flex-1 truncate animate-fade-in">{label}</span>}
      {!isCollapsed && badge === "hot" && (
        <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#C1121F]/10 text-[#C1121F] font-bold uppercase tracking-wider border border-[#C1121F]/20 animate-fade-in">
          NEW
        </span>
      )}
      {!isCollapsed && badge === "ai" && (
        <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold uppercase tracking-wider border border-blue-200 animate-fade-in">
          QWEN
        </span>
      )}
    </Link>
  );
}
