"use client";

import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Bell, Menu, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard":  "Dashboard",
  "/monitoring": "Monitoring Sensor",
  "/control":    "Kontrol Sistem",
  "/history":    "Riwayat Data",
  "/profile":    "Profil Akun",
  "/devices":    "Daftar Device",
  "/camera":     "Camera AI",
  "/support":    "Bantuan & CS",
  "/about":      "Tentang Aplikasi",
};

interface HeaderProps { onMenuOpen: () => void; }

export default function Header({ onMenuOpen }: HeaderProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const title = PAGE_TITLES[pathname] ?? "HydroSmart";

  return (
    <header className="fixed top-0 left-0 right-0 z-40 flex justify-center">
      <div className="w-full max-w-lg"
        style={{
          background: "rgba(250,250,230,0.92)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(76,175,47,0.12)",
          boxShadow: "0 2px 16px rgba(0,0,0,0.05)",
        }}>
        <div className="flex items-center justify-between px-4 py-3">
          {/* Left: Menu button */}
          <button onClick={onMenuOpen}
            className="w-9 h-9 flex items-center justify-center rounded-xl transition-all hover:bg-green-100 active:scale-95"
            aria-label="Open menu">
            <Menu className="w-5 h-5" style={{ color: "#4a6741" }} />
          </button>

          {/* Center: Title */}
          <div className="flex items-center gap-2">
            {pathname === "/dashboard" && (
              <div className="w-6 h-6 rounded-lg flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)" }}>
                <span className="text-xs">🌱</span>
              </div>
            )}
            <h1 className="font-bold text-base" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
              {title}
            </h1>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1">
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="w-9 h-9 flex items-center justify-center rounded-xl transition-all hover:bg-green-100">
              {theme === "dark"
                ? <Sun className="w-4 h-4" style={{ color: "#4a6741" }} />
                : <Moon className="w-4 h-4" style={{ color: "#4a6741" }} />}
            </button>
            <button className="w-9 h-9 flex items-center justify-center rounded-xl relative hover:bg-green-100">
              <Bell className="w-4 h-4" style={{ color: "#4a6741" }} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
