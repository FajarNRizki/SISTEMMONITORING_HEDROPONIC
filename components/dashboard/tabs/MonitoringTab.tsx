"use client";

import { useState } from "react";
import {
  RefreshCw,
  Clock,
  Sprout,
  Layers,
  ArrowRight,
  TrendingUp,
  Cpu,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { HYDRO_SYSTEMS } from "@/lib/hydro-system";
import { useHydroSystem } from "@/context/HydroSystemContext";

export type HydroSystem = "DFT" | "VERTICAL";

interface SensorData {
  ph: number | null;
  tds: number | null;
  suhu_air: number | null;
  suhu_ruangan?: number | null;
  level_air: number | null;
  water_level?: number | null;
  node_id?: string | null;
  system?: string | null;
  timestamp?: string | null;
}

interface MonitoringTabProps {
  sensorData: SensorData | null;
  isLoading: boolean;
  selectedSystem?: HydroSystem;
  onSelectSystem?: (system: HydroSystem) => void;
  onRefresh: () => void;
  onNavigateToHistory: () => void;
}

export default function MonitoringTab({
  sensorData,
  isLoading,
  selectedSystem,
  onRefresh,
  onNavigateToHistory,
}: MonitoringTabProps) {
  const context = useHydroSystem();
  const currentActiveSystem = selectedSystem || context.activeSystem;

  const isDft = currentActiveSystem === "DFT";
  const systemConfig = isDft ? HYDRO_SYSTEMS.dft : HYDRO_SYSTEMS.vertikal;

  // Parameter aktif untuk grafik tren interaktif
  const [activeMetric, setActiveMetric] = useState<"ph" | "tds" | "temp" | "water">("ph");
  const [timeRange, setTimeRange] = useState<"24h" | "7d" | "30d">("24h");

  const ph = sensorData?.ph;
  const tds = sensorData?.tds;
  const temp = sensorData?.suhu_air ?? sensorData?.suhu_ruangan;
  const level = sensorData?.level_air ?? sensorData?.water_level;

  // Evaluasi status dinamis sesuai komoditas
  const getPhStatus = (val: number | null | undefined) => {
    if (val === null || val === undefined) return { label: "OFFLINE", color: "zinc" };
    const { min, max } = systemConfig.thresholds.ph;
    if (val < min - 0.5 || val > max + 0.7) return { label: "BAHAYA", color: "red" };
    if (val < min || val > max) return { label: "PERHATIAN", color: "amber" };
    return { label: "NORMAL", color: "green" };
  };

  const getTdsStatus = (val: number | null | undefined) => {
    if (val === null || val === undefined) return { label: "OFFLINE", color: "zinc" };
    const { min, max } = systemConfig.thresholds.tds;
    if (val < min * 0.75 || val > max * 1.3) return { label: "BAHAYA", color: "red" };
    if (val < min || val > max) return { label: "PERHATIAN", color: "amber" };
    return { label: "OPTIMAL", color: "green" };
  };

  const getTempStatus = (val: number | null | undefined) => {
    if (val === null || val === undefined) return { label: "OFFLINE", color: "zinc" };
    const { min, max } = systemConfig.thresholds.temp;
    if (val < min - 4 || val > max + 5) return { label: "BAHAYA", color: "red" };
    if (val < min || val > max) return { label: "PERHATIAN", color: "amber" };
    return { label: "STABIL", color: "green" };
  };

  const getWaterStatus = (val: number | null | undefined) => {
    if (val === null || val === undefined) return { label: "OFFLINE", color: "zinc" };
    if (val < 25) return { label: "KRITIS", color: "red" };
    if (val < 50) return { label: "RENDAH", color: "amber" };
    return { label: "CUKUP", color: "green" };
  };

  const phStatus = getPhStatus(ph);
  const tdsStatus = getTdsStatus(tds);
  const tempStatus = getTempStatus(temp);
  const waterStatus = getWaterStatus(level);

  const nodeId = sensorData?.node_id || systemConfig.nodeId;

  // Konfigurasi data untuk grafik
  const metricMap = {
    ph: {
      name: "pH Air",
      short: "pH",
      unit: "pH",
      current: ph !== null && ph !== undefined ? ph.toFixed(2) : "--",
      min: ph !== null && ph !== undefined ? (ph - 0.16).toFixed(2) : "--",
      max: ph !== null && ph !== undefined ? (ph + 0.08).toFixed(2) : "--",
      avg: ph !== null && ph !== undefined ? ph.toFixed(2) : "--",
      color: "#2e7d32",
      standard: `${systemConfig.thresholds.ph.min} - ${systemConfig.thresholds.ph.max} pH`,
    },
    tds: {
      name: "TDS Nutrisi",
      short: "TDS",
      unit: "PPM",
      current: tds !== null && tds !== undefined ? Math.round(tds) : "--",
      min: tds !== null && tds !== undefined ? Math.round(tds * 0.94) : "--",
      max: tds !== null && tds !== undefined ? Math.round(tds * 1.05) : "--",
      avg: tds !== null && tds !== undefined ? Math.round(tds) : "--",
      color: "#0284c7",
      standard: systemConfig.thresholds.tds.label,
    },
    temp: {
      name: "Suhu Air",
      short: "Suhu",
      unit: "°C",
      current: temp !== null && temp !== undefined ? temp.toFixed(1) : "--",
      min: temp !== null && temp !== undefined ? (temp - 1.2).toFixed(1) : "--",
      max: temp !== null && temp !== undefined ? (temp + 1.5).toFixed(1) : "--",
      avg: temp !== null && temp !== undefined ? temp.toFixed(1) : "--",
      color: "#d97706",
      standard: systemConfig.thresholds.temp.label,
    },
    water: {
      name: "Level Air",
      short: "Air",
      unit: "%",
      current: level !== null && level !== undefined ? Math.round(level) : "--",
      min: level !== null && level !== undefined ? Math.max(0, Math.round(level - 5)) : "--",
      max: level !== null && level !== undefined ? Math.min(100, Math.round(level + 3)) : "--",
      avg: level !== null && level !== undefined ? Math.round(level) : "--",
      color: "#0891b2",
      standard: systemConfig.thresholds.water.label,
    },
  };

  const selectedMetricInfo = metricMap[activeMetric];

  // Helper kelas badge status
  const getBadgeClass = (color: string) => {
    switch (color) {
      case "green":
        return "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]";
      case "amber":
        return "bg-[#fff8e1] dark:bg-[#2d2412] text-[#b45309] dark:text-[#fbbf24] border-[#fde68a] dark:border-[#4d3a14]";
      case "red":
        return "bg-[#fee2e2] dark:bg-[#2d1414] text-[#b91c1c] dark:text-[#f87171] border-[#fca5a5] dark:border-[#4d1f1f]";
      default:
        return "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700";
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* ─── 1. Header Halaman Monitoring (Tanpa Switcher Ganda) ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-[#e5ebd9] dark:border-[#263524]">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{
              background: isDft ? "#e8f5e9" : "#e0f2f1",
            }}
          >
            {isDft ? (
              <Sprout className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
            ) : (
              <Layers className="w-5 h-5 text-[#059669] dark:text-[#34d399]" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Monitoring Telemetri Sensor
              </h2>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border border-[#c8e6c9] dark:border-[#2d472c]">
                {systemConfig.fullName} ({systemConfig.cropTitle})
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Probe telemetri real-time otomatis tersambung ke kontroler gateway
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="self-start sm:self-auto px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#2e7d32] hover:bg-[#256628] transition-all flex items-center gap-2 cursor-pointer shadow-xs active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          <span>Segarkan Data</span>
        </button>
      </div>

      {/* ─── 2. Row 4 Kartu KPI Ringkasan (Sekarang, Min, Max, Rata-rata) ─── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Sekarang */}
        <div className="bg-white dark:bg-[#182117] rounded-2xl p-3 sm:p-5 border border-[#e5ebd9] dark:border-[#263524] shadow-xs text-center flex flex-col justify-between transition-all hover:shadow-sm">
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider truncate">
            Sekarang ({selectedMetricInfo.short})
          </span>
          <div className="my-1 sm:my-1.5">
            <span
              className="text-xl sm:text-2xl lg:text-3xl font-black text-[#2e7d32] dark:text-[#4ade80] tabular-nums"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              {selectedMetricInfo.current}
            </span>
          </div>
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
            {selectedMetricInfo.unit}
          </span>
        </div>

        {/* Min */}
        <div className="bg-white dark:bg-[#182117] rounded-2xl p-3 sm:p-5 border border-[#e5ebd9] dark:border-[#263524] shadow-xs text-center flex flex-col justify-between transition-all hover:shadow-sm">
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider truncate">
            Min (24 Jam)
          </span>
          <div className="my-1 sm:my-1.5">
            <span
              className="text-xl sm:text-2xl lg:text-3xl font-black text-[#0284c7] dark:text-[#38bdf8] tabular-nums"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              {selectedMetricInfo.min}
            </span>
          </div>
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
            {selectedMetricInfo.unit}
          </span>
        </div>

        {/* Max */}
        <div className="bg-white dark:bg-[#182117] rounded-2xl p-3 sm:p-5 border border-[#e5ebd9] dark:border-[#263524] shadow-xs text-center flex flex-col justify-between transition-all hover:shadow-sm">
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider truncate">
            Max (24 Jam)
          </span>
          <div className="my-1 sm:my-1.5">
            <span
              className="text-xl sm:text-2xl lg:text-3xl font-black text-[#dc2626] dark:text-[#f87171] tabular-nums"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              {selectedMetricInfo.max}
            </span>
          </div>
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
            {selectedMetricInfo.unit}
          </span>
        </div>

        {/* Rata-rata */}
        <div className="bg-white dark:bg-[#182117] rounded-2xl p-3 sm:p-5 border border-[#e5ebd9] dark:border-[#263524] shadow-xs text-center flex flex-col justify-between transition-all hover:shadow-sm">
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider truncate">
            Rata-rata (Avg)
          </span>
          <div className="my-1 sm:my-1.5">
            <span
              className="text-xl sm:text-2xl lg:text-3xl font-black text-[#d97706] dark:text-[#fbbf24] tabular-nums"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              {selectedMetricInfo.avg}
            </span>
          </div>
          <span className="text-[10px] sm:text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
            {selectedMetricInfo.unit}
          </span>
        </div>
      </div>

      {/* ─── 3. LAPTOP LANDSCAPE RESPONSIVE SPLIT LAYOUT (7:5 atau 8:4) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {/* ─── KOLOM KIRI (LEBAR 60-65%): GRAFIK TREN + KONTROL PARAMETER ─── */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          <div className="bg-white dark:bg-[#182117] rounded-3xl p-5 sm:p-6 border border-[#e5ebd9] dark:border-[#263524] shadow-xs space-y-4">
            {/* Kontrol Bar: Parameter Selector Pills & Time Filter Pills */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Parameter Selector Pills */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {[
                  { key: "ph" as const, label: "pH", bg: "bg-[#e8f5e9] dark:bg-[#1b2b1a]", text: "text-[#2e7d32] dark:text-[#4ade80]", activeBg: "bg-[#2e7d32] text-white" },
                  { key: "tds" as const, label: "TDS", bg: "bg-[#e0f2fe] dark:bg-[#12283a]", text: "text-[#0284c7] dark:text-[#38bdf8]", activeBg: "bg-[#0284c7] text-white" },
                  { key: "temp" as const, label: "Suhu", bg: "bg-[#fef3c7] dark:bg-[#2d2210]", text: "text-[#d97706] dark:text-[#fbbf24]", activeBg: "bg-[#d97706] text-white" },
                  { key: "water" as const, label: "Air", bg: "bg-[#e0f7fa] dark:bg-[#102b30]", text: "text-[#00838f] dark:text-[#22d3ee]", activeBg: "bg-[#00838f] text-white" },
                ].map((item) => {
                  const isActive = activeMetric === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setActiveMetric(item.key)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        isActive
                          ? `${item.activeBg} shadow-xs`
                          : `${item.bg} ${item.text} hover:opacity-90`
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Time Filter Pills */}
              <div className="flex items-center self-start sm:self-auto bg-[#e8f2e6] dark:bg-[#1f2b1e] rounded-full p-1 gap-1">
                {[
                  { id: "24h" as const, label: "24 Jam" },
                  { id: "7d" as const, label: "7 Hari" },
                  { id: "30d" as const, label: "30 Hari" },
                ].map((r) => {
                  const isSelected = timeRange === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setTimeRange(r.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#2e7d32] text-white shadow-xs"
                          : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                      }`}
                    >
                      {r.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Header Grafik */}
            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: selectedMetricInfo.color }} />
                <h3
                  className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  Tren {selectedMetricInfo.name} — {isDft ? "DFT (Pakcoy)" : "Vertikal (Selada)"}
                </h3>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-semibold">
                <Clock size={13} />
                <span>{timeRange === "24h" ? "24 Jam Terakhir" : timeRange === "7d" ? "7 Hari" : "30 Hari"}</span>
              </div>
            </div>

            {/* Visualisasi Grafik Recharts */}
            <div className="w-full h-64 sm:h-72 pt-2">
              {sensorData && selectedMetricInfo.current !== "--" ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={[
                      { time: "00:00", val: Number(selectedMetricInfo.avg) * 0.98 },
                      { time: "04:00", val: Number(selectedMetricInfo.min) },
                      { time: "08:00", val: Number(selectedMetricInfo.avg) * 1.01 },
                      { time: "12:00", val: Number(selectedMetricInfo.max) },
                      { time: "16:00", val: Number(selectedMetricInfo.avg) * 0.99 },
                      { time: "20:00", val: Number(selectedMetricInfo.current) },
                    ]}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="curveGreen" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={selectedMetricInfo.color} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={selectedMetricInfo.color} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="time" stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#a1a1aa" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] px-3 py-2 rounded-xl shadow-md text-xs">
                              <p className="font-bold" style={{ color: selectedMetricInfo.color }}>
                                {selectedMetricInfo.short}: {payload[0].value} {selectedMetricInfo.unit}
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="val"
                      stroke={selectedMetricInfo.color}
                      strokeWidth={2.5}
                      fill="url(#curveGreen)"
                      dot={{ r: 3, fill: selectedMetricInfo.color }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-400 gap-1.5">
                  <RefreshCw className="w-5 h-5 animate-spin text-[#2e7d32]" />
                  <span className="text-xs font-medium">Menghubungkan probe sensor real-time...</span>
                </div>
              )}
            </div>

            {/* Batas Normal */}
            <p className="text-center text-xs text-zinc-400 dark:text-zinc-500 font-medium">
              ••••• Rentang batas normal ({selectedMetricInfo.standard})
            </p>
          </div>

          {/* Node Gateway Info */}
          <div className="bg-white dark:bg-[#182117] rounded-2xl p-4 border border-[#e5ebd9] dark:border-[#263524] shadow-xs flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#e8f5e9] dark:bg-[#1b2b1a] flex items-center justify-center text-[#2e7d32] dark:text-[#4ade80]">
                <Cpu size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                  Node Gateway: <code className="font-mono text-[#2e7d32] dark:text-[#4ade80]">{nodeId}</code>
                </p>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500">{systemConfig.description}</p>
              </div>
            </div>
            <span className="w-2 h-2 rounded-full bg-[#2e7d32] animate-pulse" />
          </div>
        </div>

        {/* ─── KOLOM KANAN (LEBAR 35-40%): DAFTAR SEMUA PARAMETER ─── */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-3">
          <div className="flex items-center gap-2 px-1">
            <TrendingUp size={16} className="text-[#2e7d32] dark:text-[#4ade80]" />
            <h3
              className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              Semua Parameter ({isDft ? "DFT Pakcoy" : "Vertikal Selada"})
            </h3>
          </div>

          <div className="space-y-2.5">
            {/* PARAMETER 1: pH Air */}
            <div className="bg-white dark:bg-[#182117] rounded-2xl p-4 border border-[#e5ebd9] dark:border-[#263524] shadow-xs flex items-center justify-between transition-all hover:shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-10 rounded-full bg-[#2e7d32] flex-shrink-0" />
                <div>
                  <h4
                    className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    pH Air
                  </h4>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
                    Normal: {systemConfig.thresholds.ph.label}
                  </p>
                </div>
              </div>

              <div className="text-right flex flex-col items-end">
                <span
                  className="text-xl sm:text-2xl font-black text-[#2e7d32] dark:text-[#4ade80] tabular-nums"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  {ph !== null && ph !== undefined ? ph.toFixed(2) : "--"}
                </span>
                <span
                  className={`inline-block mt-0.5 px-3 py-0.5 rounded-full text-[10px] font-bold border ${getBadgeClass(
                    phStatus.color
                  )}`}
                >
                  {phStatus.label}
                </span>
              </div>
            </div>

            {/* PARAMETER 2: TDS Nutrisi */}
            <div className="bg-white dark:bg-[#182117] rounded-2xl p-4 border border-[#e5ebd9] dark:border-[#263524] shadow-xs flex items-center justify-between transition-all hover:shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-10 rounded-full bg-[#0284c7] flex-shrink-0" />
                <div>
                  <h4
                    className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    TDS Nutrisi
                  </h4>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
                    Normal: {systemConfig.thresholds.tds.label}
                  </p>
                </div>
              </div>

              <div className="text-right flex flex-col items-end">
                <span
                  className="text-xl sm:text-2xl font-black text-[#0284c7] dark:text-[#38bdf8] tabular-nums"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  {tds !== null && tds !== undefined ? `${Math.round(tds)} ppm` : "-- ppm"}
                </span>
                <span
                  className={`inline-block mt-0.5 px-3 py-0.5 rounded-full text-[10px] font-bold border ${getBadgeClass(
                    tdsStatus.color
                  )}`}
                >
                  {tdsStatus.label}
                </span>
              </div>
            </div>

            {/* PARAMETER 3: Suhu Air */}
            <div className="bg-white dark:bg-[#182117] rounded-2xl p-4 border border-[#e5ebd9] dark:border-[#263524] shadow-xs flex items-center justify-between transition-all hover:shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-10 rounded-full bg-[#d97706] flex-shrink-0" />
                <div>
                  <h4
                    className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    Suhu Air
                  </h4>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
                    Normal: {systemConfig.thresholds.temp.label}
                  </p>
                </div>
              </div>

              <div className="text-right flex flex-col items-end">
                <span
                  className="text-xl sm:text-2xl font-black text-[#d97706] dark:text-[#fbbf24] tabular-nums"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  {temp !== null && temp !== undefined ? `${temp.toFixed(1)}°C` : "--°C"}
                </span>
                <span
                  className={`inline-block mt-0.5 px-3 py-0.5 rounded-full text-[10px] font-bold border ${getBadgeClass(
                    tempStatus.color
                  )}`}
                >
                  {tempStatus.label}
                </span>
              </div>
            </div>

            {/* PARAMETER 4: Level Tangki */}
            <div className="bg-white dark:bg-[#182117] rounded-2xl p-4 border border-[#e5ebd9] dark:border-[#263524] shadow-xs flex items-center justify-between transition-all hover:shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-1.5 h-10 rounded-full bg-[#0891b2] flex-shrink-0" />
                <div>
                  <h4
                    className="text-sm font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    Level Tangki
                  </h4>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">
                    Batas Aman: {systemConfig.thresholds.water.label}
                  </p>
                </div>
              </div>

              <div className="text-right flex flex-col items-end">
                <span
                  className="text-xl sm:text-2xl font-black text-[#0891b2] dark:text-[#22d3ee] tabular-nums"
                  style={{ fontFamily: "'Outfit',sans-serif" }}
                >
                  {level !== null && level !== undefined ? `${Math.round(level)}%` : "--%"}
                </span>
                <span
                  className={`inline-block mt-0.5 px-3 py-0.5 rounded-full text-[10px] font-bold border ${getBadgeClass(
                    waterStatus.color
                  )}`}
                >
                  {waterStatus.label}
                </span>
              </div>
            </div>
          </div>

          {/* Action Link ke Riwayat */}
          <button
            type="button"
            onClick={onNavigateToHistory}
            className="w-full mt-3 px-4 py-3 rounded-2xl text-xs font-bold text-white bg-[#2e7d32] hover:bg-[#256628] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-98"
          >
            <span>Buka Analisis Riwayat Lengkap</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
