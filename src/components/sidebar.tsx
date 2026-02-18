 "use client";
 
 import Link from "next/link";
 import { useEffect, useState } from "react";
 import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Factory,
  Truck,
  LineChart,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
 import { ThemeToggle } from "./theme-toggle";
 
 type Item = { label: string; href: string; icon: React.ReactNode };
 
const items: Item[] = [
  { label: "Dashboard", href: "/", icon: <LayoutDashboard size={18} /> },
  { label: "Suprimentos", href: "/supplies", icon: <Factory size={18} /> },
  { label: "Frota", href: "/fleet", icon: <Truck size={18} /> },
  { label: "Financeiro", href: "/finance", icon: <LineChart size={18} /> },
  { label: "Tema", href: "/tema", icon: <LineChart size={18} /> },
];
 
export function Sidebar() {
  const pathname = usePathname();
  const [fullscreen, setFullscreen] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("dashboard-fullscreen") === "true";
  });
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    const saved = window.localStorage.getItem("sidebar-collapsed");
    return saved === "true";
  });

  useEffect(() => {
    window.localStorage.setItem("sidebar-collapsed", String(collapsed));
  }, [collapsed]);
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === "dashboard-fullscreen") {
        setFullscreen(e.newValue === "true");
      }
    }
    function onToggle() {
      const v = typeof window !== "undefined" ? window.localStorage.getItem("dashboard-fullscreen") : "false";
      setFullscreen(v === "true");
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("dashboard-fullscreen-toggle", onToggle as EventListener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("dashboard-fullscreen-toggle", onToggle as EventListener);
    };
  }, []);
 
  return (
    <aside
      className={`h-screen sticky top-0 glass border-r border-white/10 transition-all ${
        fullscreen ? "w-0 overflow-hidden hidden" : collapsed ? "w-16" : "w-64"
      }`}
    >
      <div className="flex items-center justify-between px-3 py-3">
        <div className={`flex items-center gap-2 ${collapsed ? "justify-center w-full" : ""}`}>
          <div className="h-8 w-8 rounded-xl bg-cyan-500/30 flex items-center justify-center text-cyan-300 font-bold">
            LF
          </div>
          {!collapsed && <span className="font-semibold">LogixFlow</span>}
        </div>
        <button
          aria-label="Toggle sidebar"
          onClick={() => setCollapsed((c) => !c)}
          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>
      <div className="px-2">
        <div className="mb-2 px-2">
          <ThemeToggle />
        </div>
        <nav className="space-y-1">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl transition border ${
                  active
                    ? "bg-white/15 border-white/25"
                    : "bg-white/5 hover:bg-white/10 border-white/10"
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                {!collapsed && <span className="text-sm">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
 }
