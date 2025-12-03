"use client";

import { BarChart3, ScanLine, Settings2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";

const navigation = [
  { name: "Stats", href: "/dashboard/stats", icon: BarChart3 },
  { name: "Scan", href: "/dashboard", icon: ScanLine },
  { name: "Settings", href: "/dashboard/more", icon: Settings2 },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950/80 backdrop-blur-xl">
      {/* Gradient border top */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-zinc-700 to-transparent" />
      
      <div className="mx-auto flex h-20 max-w-md items-center justify-around px-8">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className="relative flex flex-col items-center justify-center gap-1.5 transition-all"
            >
              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute -top-6 h-1 w-12 rounded-full bg-gradient-to-r from-zinc-400 to-zinc-200"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}

              {/* Icon container */}
              <div
                className={cn(
                  "relative flex h-12 w-12 items-center justify-center rounded-2xl transition-all",
                  isActive
                    ? "bg-white shadow-lg shadow-white/20"
                    : "hover:bg-zinc-800/50"
                )}
              >
                <Icon
                  className={cn(
                    "h-6 w-6 transition-colors",
                    isActive ? "text-zinc-900" : "text-zinc-500"
                  )}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>

              {/* Label */}
              <span
                className={cn(
                  "text-[10px] font-semibold tracking-wide transition-colors",
                  isActive ? "text-white" : "text-zinc-600"
                )}
              >
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Bottom safe area for iOS */}
      <div className="h-safe-area-inset-bottom bg-zinc-950/80" />
    </nav>
  );
}
