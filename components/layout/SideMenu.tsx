"use client";

import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, LayoutDashboard, LineChart, SlidersHorizontal, History, User, Cpu, Camera, HeadphonesIcon, Info, LogOut } from "lucide-react";

const menuItems = [
  { section: "Utama", items: [
    { href: "/dashboard",  label: "Dashboard",    Icon: LayoutDashboard,    badge: null },
    { href: "/monitoring", label: "Monitoring",   Icon: LineChart,          badge: null },
    { href: "/control",    label: "Kontrol",      Icon: SlidersHorizontal,  badge: null },
    { href: "/history",    label: "Riwayat Data", Icon: History,            badge: null },
  ]},
  { section: "Perangkat & AI", items: [
    { href: "/devices", label: "Daftar Device",  Icon: Cpu,              badge: "2" },
    { href: "/camera",  label: "Camera AI",      Icon: Camera,           badge: "Baru" },
  ]},
  { section: "Lainnya", items: [
    { href: "/profile", label: "Profil",          Icon: User,             badge: null },
    { href: "/support", label: "Bantuan & CS",    Icon: HeadphonesIcon,   badge: null },
    { href: "/about",   label: "Tentang Aplikasi",Icon: Info,             badge: null },
  ]},
];

interface SideMenuProps {
  open: boolean;
  onClose: () => void;
  user: { name: string; email: string };
}

export default function SideMenu({ open, onClose, user }: SideMenuProps) {
  const router = useRouter();

  const navigate = (href: string) => {
    router.push(href);
    onClose();
  };

  const logout = () => {
    localStorage.removeItem("hydrosmart_user");
    router.replace("/login");
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose} />

          {/* Drawer */}
          <motion.div className="fixed left-0 top-0 bottom-0 z-50 w-72 flex flex-col overflow-y-auto"
            style={{ background: "rgba(250,250,230,0.97)", backdropFilter: "blur(20px)", borderRight: "1px solid rgba(76,175,47,0.12)" }}
            initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}>

            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: "rgba(76,175,47,0.12)" }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)" }}>
                  <span className="text-xl">🌱</span>
                </div>
                <div>
                  <p className="font-bold text-sm" style={{ color: "#1a2e1c", fontFamily: "'Outfit',sans-serif" }}>HydroSmart</p>
                  <p className="text-xs" style={{ color: "#7a9c70" }}>IoT Hydroponic System</p>
                </div>
              </div>
              <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-green-100">
                <X className="w-4 h-4" style={{ color: "#4a6741" }} />
              </button>
            </div>

            {/* User Card */}
            <div className="mx-4 mt-4 p-3 rounded-2xl" style={{ background: "rgba(76,175,47,0.08)", border: "1px solid rgba(76,175,47,0.15)" }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white"
                  style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)" }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate" style={{ color: "#1a2e1c" }}>{user.name}</p>
                  <p className="text-xs truncate" style={{ color: "#7a9c70" }}>{user.email}</p>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="flex-1 p-4 space-y-5">
              {menuItems.map(({ section, items }) => (
                <div key={section}>
                  <p className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: "#a0b8a0" }}>{section}</p>
                  <div className="space-y-1">
                    {items.map(({ href, label, Icon, badge }) => (
                      <button key={href} onClick={() => navigate(href)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all hover:bg-green-100 active:scale-98 group">
                        <Icon className="w-4.5 h-4.5 flex-shrink-0" style={{ color: "#4a6741" }} />
                        <span className="flex-1 text-sm font-medium" style={{ color: "#1a2e1c" }}>{label}</span>
                        {badge && (
                          <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                            style={{ background: "rgba(76,175,47,0.15)", color: "#2E7D32" }}>
                            {badge}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Logout */}
            <div className="p-4 border-t" style={{ borderColor: "rgba(76,175,47,0.12)" }}>
              <button onClick={logout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all hover:bg-red-50">
                <LogOut className="w-4 h-4" style={{ color: "#F44336" }} />
                <span className="text-sm font-medium" style={{ color: "#F44336" }}>Keluar</span>
              </button>
              <p className="text-center text-xs mt-3" style={{ color: "#b0c8b0" }}>HydroSmart v1.0.0 · 2026</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
