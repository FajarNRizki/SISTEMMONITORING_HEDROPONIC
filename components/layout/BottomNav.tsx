"use client";

import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { LayoutDashboard, LineChart, SlidersHorizontal, History, User } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard",  label: "Dashboard",  Icon: LayoutDashboard },
  { href: "/monitoring", label: "Monitor",    Icon: LineChart        },
  { href: "/control",    label: "Kontrol",    Icon: SlidersHorizontal},
  { href: "/history",    label: "Riwayat",    Icon: History          },
  { href: "/profile",    label: "Profil",     Icon: User             },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-center">
      <div className="w-full max-w-lg mx-auto"
        style={{
          background: "rgba(250,250,230,0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderTop: "1px solid rgba(76,175,47,0.15)",
          boxShadow: "0 -4px 24px rgba(0,0,0,0.08)",
        }}>
        <div className="flex items-center justify-around py-2 px-1">
          {navItems.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <button key={href} onClick={() => router.push(href)}
                className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl relative min-w-[60px] transition-all duration-200">
                {active && (
                  <motion.div layoutId="nav-pill"
                    className="absolute inset-0 rounded-2xl"
                    style={{ background: "rgba(76,175,47,0.12)" }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                )}
                <div className={cn("relative z-10 transition-transform duration-200", active && "scale-110")}>
                  <Icon
                    className={cn("w-5 h-5 transition-colors duration-200", active ? "stroke-[2.5px]" : "stroke-[1.8px]")}
                    style={{ color: active ? "#4CAF2F" : "#7a9c70" }} />
                  {/* Notification dot placeholder */}
                  {href === "/dashboard" && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full" />
                  )}
                </div>
                <span className={cn("text-xs font-medium relative z-10 transition-colors duration-200",
                  active ? "font-semibold" : "")}
                  style={{ color: active ? "#4CAF2F" : "#7a9c70", fontSize: "0.68rem" }}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
        {/* iOS home indicator safe area */}
        <div className="h-safe-area-inset-bottom" />
      </div>
    </nav>
  );
}
