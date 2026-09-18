"use client";

import { motion } from "framer-motion";
import { Globe, Share2, Mail } from "lucide-react";

const TEAM = [
  { name: "Arif Nugraha",    role: "Lead Developer & IoT Engineer",        emoji: "👨‍💻", initials: "AN" },
  { name: "Siti Rahmawati",  role: "AI Engineer (YOLOv8 & Fuzzy Logic)",   emoji: "🧠", initials: "SR" },
  { name: "Budi Santoso",    role: "Backend & Database Engineer",           emoji: "⚙️", initials: "BS" },
  { name: "Dina Kusuma",     role: "Frontend & UI/UX Designer",            emoji: "🎨", initials: "DK" },
];

const TECH_STACK = [
  { label: "Raspberry Pi 4",    icon: "🖥️",  desc: "Edge computing & sensor gateway" },
  { label: "YOLOv8",           icon: "👁️",  desc: "Plant growth phase detection" },
  { label: "Fuzzy Logic",       icon: "🧮",  desc: "Automated nutrient control" },
  { label: "pH Sensor",         icon: "🔬",  desc: "Akurasi ±0.1 pH" },
  { label: "TDS Sensor",        icon: "💧",  desc: "Range 0–9999 ppm" },
  { label: "DHT22",             icon: "🌡️",  desc: "Suhu & kelembaban udara" },
  { label: "HC-SR04",           icon: "📡",  desc: "Level ketinggian air ultrasonik" },
  { label: "BTS7960 Motor Driver", icon: "⚡", desc: "Kontrol pompa peristaltik" },
  { label: "Next.js 14",        icon: "⚛️",  desc: "Frontend & API routes" },
  { label: "Tailwind CSS",      icon: "🎨",  desc: "Utility-first styling" },
  { label: "Recharts",          icon: "📊",  desc: "Interactive data visualization" },
  { label: "Firebase",          icon: "🔥",  desc: "Realtime database & auth" },
];

export default function AboutPage() {
  return (
    <div className="page-container max-w-lg mx-auto">
      {/* Hero */}
      <motion.div className="text-center mb-8 pt-2" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4"
          style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)", boxShadow: "0 8px 32px rgba(76,175,47,0.35)" }}>
          <span className="text-4xl">🌱</span>
        </div>
        <h1 className="text-3xl font-black mb-1" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
          Hydro<span style={{ color: "#4CAF2F" }}>Smart</span>
        </h1>
        <p className="text-sm font-medium mb-3" style={{ color: "#7a9c70" }}>
          IoT Hydroponic Monitoring & Control System
        </p>
        <span className="badge badge-normal text-xs px-3 py-1">v1.0.0 · 2026</span>
      </motion.div>

      {/* Description */}
      <motion.div className="glass-card p-5 mb-5"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="section-header mb-3">📖 Tentang Proyek</div>
        <p className="text-sm leading-relaxed" style={{ color: "#4a6741" }}>
          <strong>HydroSmart</strong> adalah sistem monitoring dan kontrol hidroponik berbasis Internet of Things (IoT) 
          yang dirancang untuk petani modern. Sistem ini mengintegrasikan sensor-sensor presisi dengan kecerdasan buatan 
          untuk mengotomatisasi pengelolaan nutrisi tanaman secara real-time.
        </p>
        <p className="text-sm leading-relaxed mt-3" style={{ color: "#4a6741" }}>
          Menggunakan teknik <em>Deep Flow Technique (DFT)</em> dengan kendali <strong>Logika Fuzzy</strong> untuk 
          menjaga kestabilan nutrisi, serta <strong>YOLOv8</strong> untuk mendeteksi fase pertumbuhan tanaman 
          secara visual. Data dapat dipantau dari mana saja melalui aplikasi web mobile-friendly ini.
        </p>
      </motion.div>

      {/* Goals */}
      <motion.div className="glass-card p-5 mb-5"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div className="section-header mb-3">🎯 Tujuan Proyek</div>
        <div className="space-y-2.5">
          {[
            "Mengotomatisasi pengendalian nutrisi & pH secara presisi menggunakan fuzzy logic",
            "Mendeteksi fase pertumbuhan tanaman secara visual menggunakan AI (YOLOv8)",
            "Memungkinkan monitoring jarak jauh dari mana saja via smartphone",
            "Membantu petani hidroponik meningkatkan efisiensi & hasil panen",
            "Menjadi platform open-source untuk pengembangan pertanian cerdas Indonesia",
          ].map((goal, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: "rgba(76,175,47,0.15)" }}>
                <span className="text-xs font-bold" style={{ color: "#4CAF2F" }}>✓</span>
              </div>
              <p className="text-sm" style={{ color: "#4a6741" }}>{goal}</p>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Tech Stack */}
      <div className="section-header mb-3">⚙️ Teknologi yang Digunakan</div>
      <div className="grid grid-cols-2 gap-2 mb-6">
        {TECH_STACK.map(({ label, icon, desc }, i) => (
          <motion.div key={label} className="glass-card p-3 flex items-start gap-2"
            initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
            <span className="text-xl flex-shrink-0">{icon}</span>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate" style={{ color: "#1a2e1c" }}>{label}</p>
              <p className="text-xs" style={{ color: "#7a9c70" }}>{desc}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Team */}
      <div className="section-header mb-3">👥 Tim Pengembang</div>
      <div className="space-y-3 mb-6">
        {TEAM.map(({ name, role, emoji, initials }, i) => (
          <motion.div key={name} className="glass-card p-4 flex items-center gap-3"
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-white flex-shrink-0"
              style={{ background: `linear-gradient(135deg, hsl(${i * 60 + 120}, 60%, 40%), hsl(${i * 60 + 140}, 60%, 30%))` }}>
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-sm" style={{ color: "#1a2e1c" }}>{name}</p>
              <p className="text-xs" style={{ color: "#7a9c70" }}>{role}</p>
            </div>
            <span className="text-2xl">{emoji}</span>
          </motion.div>
        ))}
      </div>

      {/* Social/Contact */}
      <motion.div className="glass-card p-5 mb-6"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="section-header mb-3">🔗 Kontak & Sosial Media</div>
        <div className="space-y-3">
          {[
            { icon: Globe,     label: "GitHub",     value: "github.com/hydrosmart-iot", color: "#1a2e1c" },
            { icon: Share2,    label: "Instagram",  value: "@hydrosmart.official",      color: "#E1306C" },
            { icon: Mail,      label: "Email",      value: "hello@hydrosmart.id",       color: "#4CAF2F" },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <div>
                <p className="text-xs" style={{ color: "#7a9c70" }}>{label}</p>
                <p className="text-sm font-medium" style={{ color: "#1a2e1c" }}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      <p className="text-center text-xs pb-2" style={{ color: "#b0c8b0" }}>
        © 2026 HydroSmart Team · Sistem Informasi · Proyek Berbasis Lab (PBL)
      </p>
    </div>
  );
}
