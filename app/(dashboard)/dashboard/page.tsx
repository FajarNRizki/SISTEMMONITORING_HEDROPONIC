"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import SensorCard from "@/components/dashboard/SensorCard";
import AlertBanner from "@/components/dashboard/AlertBanner";
import {
  generateSensorReading, MOCK_DEVICES, MOCK_CONTROL_SETTINGS,
  generateAIDetections, generateAlerts, PHASE_LABELS, PHASE_COLORS,
} from "@/lib/mock-data";
import { SensorReading, Alert, AIDetection } from "@/types";
import { Wifi, WifiOff, RefreshCw, Cpu, Camera, Leaf, ChevronRight, Clock } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const [reading, setReading] = useState<SensorReading | null>(null);
  const [prevReading, setPrevReading] = useState<SensorReading | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [detections] = useState(() => generateAIDetections("dev-001", 6));
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [user, setUser] = useState<{ name: string } | null>(null);
  const device = MOCK_DEVICES[0];
  const settings = MOCK_CONTROL_SETTINGS;
  const latestDetection = detections[0];
  const totalPlants = latestDetection.plantCountSeedling + latestDetection.plantCountYoung +
                      latestDetection.plantCountJuvenile + latestDetection.plantCountReady;

  // Initial load
  useEffect(() => {
    const stored = localStorage.getItem("hydrosmart_user");
    if (stored) setUser(JSON.parse(stored));
    const initial = generateSensorReading("dev-001");
    setReading(initial);
    setAlerts(generateAlerts(initial, "dev-001"));
  }, []);

  // Realtime polling every 4 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPrevReading(reading);
      const next = generateSensorReading("dev-001");
      setReading(next);
      setAlerts(generateAlerts(next, "dev-001"));
      setLastUpdate(new Date());
    }, 4000);
    return () => clearInterval(interval);
  }, [reading]);

  const dismissAlert = (id: string) => setAlerts(a => a.filter(x => x.id !== id));

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 11) return "Selamat Pagi";
    if (h < 15) return "Selamat Siang";
    if (h < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  return (
    <div className="page-container max-w-lg mx-auto">
      {/* Greeting */}
      <motion.div className="mb-5" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm font-medium" style={{ color: "#7a9c70" }}>{greeting()}, 👋</p>
        <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
          {user?.name?.split(" ")[0] ?? "Operator"}
        </h2>
        <div className="flex items-center gap-1.5 mt-1">
          <Clock className="w-3.5 h-3.5" style={{ color: "#a0b8a0" }} />
          <p className="text-xs" style={{ color: "#a0b8a0" }}>
            Update terakhir: {formatRelativeTime(lastUpdate.toISOString())}
          </p>
          <div className="pulse-dot ml-1" />
        </div>
      </motion.div>

      {/* Alerts */}
      <AlertBanner alerts={alerts} onDismiss={dismissAlert} />

      {/* Device Status Card */}
      <motion.div className="glass-card p-4 mb-5 flex items-center gap-3"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: "rgba(76,175,47,0.1)" }}>
          <Cpu className="w-5 h-5" style={{ color: "#4CAF2F" }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate" style={{ color: "#1a2e1c" }}>{device.name}</p>
          <p className="text-xs" style={{ color: "#7a9c70" }}>{device.location} · {device.ipAddress}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="pulse-dot" />
          <span className="badge badge-online">Online</span>
        </div>
      </motion.div>

      {/* System Mode Card */}
      <motion.div className="glass-card p-4 mb-5"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
              style={{ background: "rgba(76,175,47,0.08)" }}>
              {settings.plantType.icon}
            </div>
            <div>
              <p className="font-bold text-sm" style={{ color: "#1a2e1c" }}>{settings.plantType.name}</p>
              <p className="text-xs" style={{ color: "#7a9c70" }}>
                Mode {settings.modeSystem} · Setpoint {settings.setpointPpm} ppm
              </p>
            </div>
          </div>
          <div className="text-right">
            <span className="badge badge-normal text-xs">Fuzzy Aktif</span>
            <p className="text-xs mt-1" style={{ color: "#a0b8a0" }}>pH target: {settings.plantType.minPh}–{settings.plantType.maxPh}</p>
          </div>
        </div>
        <button onClick={() => router.push("/control")}
          className="mt-3 w-full text-xs font-semibold py-2 rounded-xl transition-all hover:bg-green-50"
          style={{ color: "#4CAF2F", border: "1px dashed rgba(76,175,47,0.3)" }}>
          ⚙️ Ubah Pengaturan Tanaman →
        </button>
      </motion.div>

      {/* Sensor Cards Grid */}
      <div className="section-header">
        <Leaf className="w-4 h-4" style={{ color: "#4CAF2F" }} />
        <span>Sensor Real-time</span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {["ph", "tdsPpm", "temperature", "humidity"].map((key, i) => (
          <SensorCard
            key={key}
            sensorKey={key}
            value={reading ? (reading as any)[key] : undefined}
            prevValue={prevReading ? (prevReading as any)[key] : undefined}
            index={i}
          />
        ))}
      </div>

      {/* Water Level — full width */}
      <div className="mb-5">
        <SensorCard
          sensorKey="waterLevelPct"
          value={reading?.waterLevelPct}
          prevValue={prevReading?.waterLevelPct}
          index={4}
        />
      </div>

      {/* AI Detection Summary */}
      <div className="section-header">
        <Camera className="w-4 h-4" style={{ color: "#4CAF2F" }} />
        <span>AI Detection Terkini</span>
      </div>

      <motion.div className="glass-card p-4 mb-5"
        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <div className="flex items-center gap-3 mb-3">
          <div className="relative w-14 h-14 rounded-xl overflow-hidden flex-shrink-0">
            <img src={latestDetection?.imageUrl} alt="AI Detection" className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.3)" }}>
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-sm" style={{ color: "#1a2e1c" }}>
              {PHASE_LABELS[latestDetection?.phaseDetected ?? "young"]}
            </p>
            <p className="text-xs" style={{ color: "#7a9c70" }}>
              Confidence: {((latestDetection?.confidence ?? 0) * 100).toFixed(1)}%
            </p>
            <p className="text-xs" style={{ color: "#a0b8a0" }}>Total: {totalPlants} tanaman terdeteksi</p>
          </div>
          <button onClick={() => router.push("/camera")}>
            <ChevronRight className="w-5 h-5" style={{ color: "#4CAF2F" }} />
          </button>
        </div>
        
        {/* Phase distribution */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { key: "seedling",  label: "Bibit",    count: latestDetection?.plantCountSeedling },
            { key: "young",     label: "Muda",     count: latestDetection?.plantCountYoung },
            { key: "juvenile",  label: "Remaja",   count: latestDetection?.plantCountJuvenile },
            { key: "ready",     label: "Panen",    count: latestDetection?.plantCountReady },
          ].map(({ key, label, count }) => (
            <div key={key} className="text-center p-2 rounded-xl" style={{ background: `${PHASE_COLORS[key as keyof typeof PHASE_COLORS]}30` }}>
              <p className="text-lg font-black" style={{ color: "#1a2e1c", fontFamily: "'Outfit',sans-serif" }}>{count}</p>
              <p className="text-xs" style={{ color: "#7a9c70" }}>{label}</p>
            </div>
          ))}
        </div>

        {(latestDetection?.plantCountReady ?? 0) > 0 && (
          <div className="mt-3 p-2.5 rounded-xl flex items-center gap-2"
            style={{ background: "rgba(241,148,138,0.15)", border: "1px solid rgba(241,148,138,0.3)" }}>
            <span className="text-lg">🎉</span>
            <p className="text-xs font-semibold" style={{ color: "#c62828" }}>
              {latestDetection?.plantCountReady} tanaman siap panen! Segera lakukan pemanenan.
            </p>
          </div>
        )}
      </motion.div>

      {/* Quick Actions */}
      <div className="section-header">
        <RefreshCw className="w-4 h-4" style={{ color: "#4CAF2F" }} />
        <span>Akses Cepat</span>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        {[
          { label: "Grafik Sensor",   icon: "📊", href: "/monitoring", desc: "Lihat tren data" },
          { label: "Kontrol Pompa",   icon: "⚙️", href: "/control",    desc: "Fuzzy & manual" },
          { label: "Camera AI",       icon: "🎥", href: "/camera",     desc: "Deteksi YOLOv8" },
          { label: "Daftar Device",   icon: "📡", href: "/devices",    desc: "2 perangkat" },
        ].map(({ label, icon, href, desc }) => (
          <motion.button key={href}
            onClick={() => router.push(href)}
            className="glass-card p-4 text-left active:scale-95 transition-transform"
            whileTap={{ scale: 0.95 }}>
            <div className="text-2xl mb-2">{icon}</div>
            <p className="font-semibold text-sm" style={{ color: "#1a2e1c" }}>{label}</p>
            <p className="text-xs" style={{ color: "#7a9c70" }}>{desc}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
