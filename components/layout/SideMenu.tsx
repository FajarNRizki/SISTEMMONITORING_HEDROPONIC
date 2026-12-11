"use client";

import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  LayoutDashboard,
  LineChart,
  SlidersHorizontal,
  History,
  User,
  Video,
  Info,
  LogOut,
  Leaf,
  Lock,
  ShieldCheck,
  UserCheck,
  RefreshCw,
  CalendarDays,
  Sun,
  Moon,
} from "lucide-react";
import { useAuthRole } from "@/context/AuthRoleContext";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

interface SideMenuProps {
  open: boolean;
  onClose: () => void;
  user: { name: string; email: string };
  userRole?: "admin" | "user";
}

export default function SideMenu({ open, onClose }: SideMenuProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isAdmin, toggleRole } = useAuthRole();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && (theme === "dark" || resolvedTheme === "dark");

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  const navigate = (href: string) => {
    router.push(href);
    onClose();
  };

  const logout = () => {
    localStorage.removeItem("hydrosmart_user");
    router.replace("/login");
  };

  const menuItems = [
    {
      section: "Utama",
      items: [
        { href: "/dashboard",     label: "Dashboard",       Icon: LayoutDashboard,   adminOnly: false },
        { href: "/monitoring",    label: "Monitoring",      Icon: LineChart,         adminOnly: false },
        { href: "/calendar",      label: "Kalender Tanam",  Icon: CalendarDays,      adminOnly: false },
        { href: "/iot-dashboard", label: "Live Cam & AI",   Icon: Video,             adminOnly: false },
        { href: "/control",       label: "Kontrol Sistem",  Icon: SlidersHorizontal, adminOnly: true },
        { href: "/history",       label: "Riwayat Data",    Icon: History,           adminOnly: false },
      ],
    },
    {
      section: "Lainnya",
      items: [
        { href: "/profile", label: "Profil Akun",     Icon: User, adminOnly: false },
        { href: "/about",   label: "Tentang Sistem",  Icon: Info, adminOnly: false },
      ],
    },
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Drawer for Mobile */}
          <motion.div
            className="fixed left-0 top-0 bottom-0 z-50 w-72 flex flex-col overflow-y-auto bg-white dark:bg-[#161d15] border-r border-[#e5ebd9] dark:border-[#263524] md:hidden shadow-2xl"
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#e5ebd9] dark:border-[#263524]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#2e7d32] flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p
                    className="font-bold text-sm text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    HydroSmart
                  </p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">IoT Monitoring System</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle tema gelap atau terang"
                  title={isDark ? "Beralih ke mode terang" : "Beralih ke mode gelap"}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e] text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
                >
                  {mounted ? (
                    isDark ? (
                      <Sun size={16} className="text-amber-400" />
                    ) : (
                      <Moon size={16} className="text-zinc-600" />
                    )
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full bg-zinc-300 dark:bg-zinc-700 animate-pulse" />
                  )}
                </button>
                <button
                  onClick={onClose}
                  className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e]"
                  aria-label="Tutup menu"
                >
                  <X className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                </button>
              </div>
            </div>

            {/* User Card */}
            <div className="mx-3 mt-3 p-3 rounded-xl bg-[#f7f9f2] dark:bg-[#1b241a] border border-[#e5ebd9] dark:border-[#263524]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#2e7d32] flex items-center justify-center font-bold text-white text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">{user.name}</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">{user.email}</p>
                </div>
              </div>

              {/* Role badge + Switcher */}
              <div className="mt-2.5 flex items-center justify-between gap-1 pt-2 border-t border-[#e5ebd9] dark:border-[#263524]">
                <div
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                    isAdmin
                      ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                      : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700"
                  }`}
                >
                  {isAdmin ? <ShieldCheck size={12} /> : <UserCheck size={12} />}
                  <span>{isAdmin ? "Administrator" : "Operator / Viewer"}</span>
                </div>

                <button
                  type="button"
                  onClick={toggleRole}
                  className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 hover:text-[#2e7d32] dark:hover:text-[#4ade80] flex items-center gap-1 px-1.5 py-0.5 rounded hover:bg-white dark:hover:bg-[#232f21] cursor-pointer"
                >
                  <RefreshCw size={10} />
                  <span>Ganti</span>
                </button>
              </div>
            </div>

            {/* Menu Items */}
            <div className="flex-1 p-3 space-y-4 mt-1">
              {menuItems.map(({ section, items }) => (
                <div key={section}>
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-1.5 px-2">
                    {section}
                  </p>
                  <div className="space-y-0.5">
                    {items.map(({ href, label, Icon, adminOnly }) => {
                      const active = pathname === href;
                      const locked = adminOnly && !isAdmin;
                      return (
                        <button
                          key={href}
                          onClick={() => !locked && navigate(href)}
                          disabled={locked}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-sm transition-all group ${
                            active
                              ? "bg-[#eef5e6] dark:bg-[#202d1f] text-[#2e7d32] dark:text-[#4ade80] font-semibold"
                              : locked
                              ? "text-zinc-400 dark:text-zinc-600 cursor-not-allowed"
                              : "text-zinc-700 dark:text-zinc-300 hover:bg-[#f0f4ea] dark:hover:bg-[#1f2b1e]"
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 flex-shrink-0 ${
                              active
                                ? "text-[#2e7d32] dark:text-[#4ade80]"
                                : locked
                                ? "text-zinc-400 dark:text-zinc-600"
                                : "text-zinc-500 dark:text-zinc-400"
                            }`}
                          />
                          <span className="flex-1 font-medium">{label}</span>
                          {locked && <Lock size={12} className="text-zinc-400 dark:text-zinc-600" />}
                          {active && (
                            <div className="w-1.5 h-1.5 rounded-full bg-[#2e7d32] dark:bg-[#4ade80]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Pengaturan Tema Tampilan & Logout */}
            <div className="p-3 border-t border-[#e5ebd9] dark:border-[#263524] space-y-2">
              {/* Tema Tampilan Mobile */}
              <div className="p-2.5 rounded-xl bg-[#f7f9f2] dark:bg-[#1b241a] border border-[#e5ebd9] dark:border-[#263524] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white dark:bg-[#232f21] flex items-center justify-center border border-[#e5ebd9] dark:border-[#2d472c]">
                    {isDark ? (
                      <Moon size={14} className="text-amber-400" />
                    ) : (
                      <Sun size={14} className="text-amber-500" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                      {isDark ? "Mode Gelap" : "Mode Terang"}
                    </p>
                    <p className="text-[10px] text-zinc-400 dark:text-zinc-500">
                      Tema Tampilan Visual
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all bg-white dark:bg-[#232f21] border border-[#e5ebd9] dark:border-[#2d472c] text-zinc-800 dark:text-zinc-200 shadow-2xs hover:bg-[#f0f4ea] dark:hover:bg-[#283826] cursor-pointer flex items-center gap-1"
                >
                  {isDark ? <Sun size={11} className="text-amber-400" /> : <Moon size={11} className="text-zinc-500" />}
                  <span>{isDark ? "Terang" : "Gelap"}</span>
                </button>
              </div>

              {/* Tombol Logout */}
              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Keluar dari Akun</span>
              </button>
              <p className="text-center text-[10px] text-zinc-400 dark:text-zinc-500 mt-1">HydroSmart IoT System v2.0</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
