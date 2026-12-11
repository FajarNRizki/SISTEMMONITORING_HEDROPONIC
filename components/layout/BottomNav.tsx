"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, LineChart, SlidersHorizontal, Video, User,
} from "lucide-react";

const navItems = [
  { href: "/dashboard",      label: "Dashboard",  Icon: LayoutDashboard },
  { href: "/monitoring",     label: "Monitor",    Icon: LineChart        },
  { href: "/iot-dashboard",  label: "Live Cam",   Icon: Video            },
  { href: "/control",        label: "Kontrol",    Icon: SlidersHorizontal},
  { href: "/profile",        label: "Profil",     Icon: User             },
];

export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden justify-center">
      <div className="w-full bg-white/95 dark:bg-[#161d15]/95 backdrop-blur-md border-t border-[#e5ebd9] dark:border-[#263524] shadow-lg">
        <div className="flex items-center justify-around py-2 px-1">
          {navItems.map(({ href, label, Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <button
                key={href}
                onClick={() => router.push(href)}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg relative min-w-[56px] transition-all duration-150 ${
                  active ? "text-[#2e7d32] dark:text-[#4ade80] font-bold" : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600 dark:hover:text-zinc-300"
                }`}
              >
                {active && (
                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-1 rounded-full bg-[#2e7d32] dark:bg-[#4ade80]" />
                )}
                <Icon
                  className={`w-5 h-5 transition-all ${active ? "stroke-[2.4px]" : "stroke-[1.6px]"}`}
                />
                <span
                  className={`text-[10px] transition-all ${active ? "font-bold" : "font-medium"}`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
        {/* iOS safe area */}
        <div className="h-safe-area-inset-bottom" />
      </div>
    </nav>
  );
}
