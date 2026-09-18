"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { Camera, Edit2, Key, LogOut, ChevronRight, Cpu, Save, X } from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const [user]     = useState(() => JSON.parse(localStorage.getItem("hydrosmart_user") || '{"name":"Operator HydroSmart","email":"operator@hydrosmart.id"}'));
  const [editMode, setEditMode] = useState(false);
  const [showPassModal, setShowPassModal] = useState(false);
  const [name, setName]       = useState(user.name);
  const [newPass, setNewPass] = useState({ current: "", next: "", confirm: "" });
  const [saved, setSaved]     = useState(false);

  const handleSave = () => {
    const updated = { ...user, name };
    localStorage.setItem("hydrosmart_user", JSON.stringify(updated));
    setEditMode(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem("hydrosmart_user");
    router.replace("/login");
  };

  const avatar = name?.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="page-container max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>Profil Akun</h2>
      </motion.div>

      {saved && (
        <motion.div className="mb-4 p-3 rounded-xl text-sm font-semibold text-center"
          style={{ background: "rgba(76,175,47,0.12)", color: "#2E7D32" }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          ✅ Profil berhasil disimpan!
        </motion.div>
      )}

      {/* Avatar */}
      <motion.div className="glass-card p-6 mb-4 flex flex-col items-center"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="relative mb-4">
          <div className="w-24 h-24 rounded-full flex items-center justify-center text-3xl font-black text-white"
            style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)", boxShadow: "0 8px 24px rgba(76,175,47,0.35)" }}>
            {avatar}
          </div>
          <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow"
            style={{ background: "#4CAF2F" }}>
            <Camera className="w-3.5 h-3.5 text-white" />
          </button>
        </div>

        {editMode ? (
          <div className="w-full space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "#4a6741" }}>Nama Lengkap</label>
              <input value={name} onChange={e => setName(e.target.value)} className="input-field text-center" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: "#4a6741" }}>Email</label>
              <input value={user.email} disabled className="input-field text-center opacity-60 cursor-not-allowed" />
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditMode(false)} className="btn-outline flex-1 py-2 text-sm">Batal</button>
              <button onClick={handleSave} className="btn-hydro flex-1 py-2 text-sm flex items-center justify-center gap-1.5">
                <Save className="w-3.5 h-3.5" /> Simpan
              </button>
            </div>
          </div>
        ) : (
          <>
            <p className="font-black text-xl" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>{name}</p>
            <p className="text-sm mb-4" style={{ color: "#7a9c70" }}>{user.email}</p>
            <button onClick={() => setEditMode(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold"
              style={{ background: "rgba(76,175,47,0.08)", color: "#4CAF2F", border: "1px solid rgba(76,175,47,0.2)" }}>
              <Edit2 className="w-3.5 h-3.5" /> Edit Profil
            </button>
          </>
        )}
      </motion.div>

      {/* Info Cards */}
      {[
        { label: "Device Terhubung", value: "2 Raspberry Pi", icon: Cpu,       color: "#4CAF2F" },
        { label: "Mode Sistem",      value: "DFT Aktif",      icon: undefined,  color: "#2196F3", emoji: "🌊" },
        { label: "Versi Aplikasi",   value: "HydroSmart v1.0.0", icon: undefined, color: "#FF9800", emoji: "🚀" },
      ].map(({ label, value, icon: Icon, color, emoji }, i) => (
        <motion.div key={label} className="glass-card p-4 mb-3 flex items-center gap-3"
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: `${color}18` }}>
            {Icon ? <Icon className="w-5 h-5" style={{ color }} /> : <span className="text-xl">{emoji}</span>}
          </div>
          <div className="flex-1">
            <p className="text-xs" style={{ color: "#7a9c70" }}>{label}</p>
            <p className="font-semibold text-sm" style={{ color: "#1a2e1c" }}>{value}</p>
          </div>
          <ChevronRight className="w-4 h-4" style={{ color: "#b0c8b0" }} />
        </motion.div>
      ))}

      {/* Actions */}
      <div className="space-y-2 mt-4">
        <button onClick={() => setShowPassModal(true)}
          className="glass-card w-full p-4 flex items-center gap-3 text-left hover:bg-green-50 transition-colors">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(156,39,176,0.1)" }}>
            <Key className="w-5 h-5" style={{ color: "#9C27B0" }} />
          </div>
          <p className="flex-1 font-semibold text-sm" style={{ color: "#1a2e1c" }}>Ubah Password</p>
          <ChevronRight className="w-4 h-4" style={{ color: "#b0c8b0" }} />
        </button>

        <button onClick={handleLogout}
          className="glass-card w-full p-4 flex items-center gap-3 text-left hover:bg-red-50 transition-colors">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: "rgba(244,67,54,0.1)" }}>
            <LogOut className="w-5 h-5" style={{ color: "#F44336" }} />
          </div>
          <p className="flex-1 font-semibold text-sm" style={{ color: "#F44336" }}>Keluar dari Akun</p>
        </button>
      </div>

      {/* Change Password Modal */}
      {showPassModal && (
        <>
          <div className="fixed inset-0 z-50 bg-black/50" onClick={() => setShowPassModal(false)} />
          <motion.div className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 glass-card p-6 max-w-sm mx-auto"
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold" style={{ color: "#1a2e1c" }}>Ubah Password</h3>
              <button onClick={() => setShowPassModal(false)}>
                <X className="w-4 h-4" style={{ color: "#7a9c70" }} />
              </button>
            </div>
            <div className="space-y-3 mb-4">
              {["Password Lama", "Password Baru", "Konfirmasi Password"].map((label, i) => (
                <div key={label}>
                  <label className="block text-xs font-medium mb-1" style={{ color: "#4a6741" }}>{label}</label>
                  <input type="password" placeholder="••••••••" className="input-field" />
                </div>
              ))}
            </div>
            <button className="btn-hydro w-full">Simpan Password</button>
          </motion.div>
        </>
      )}
    </div>
  );
}
