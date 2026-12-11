"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { LineChart, Clock, TrendingDown, TrendingUp, BarChart2, AlertCircle, Sprout, Layers, Download, Check } from "lucide-react";
import { useHydroSystem } from "@/context/HydroSystemContext";

export type HydroSystem = "DFT" | "VERTICAL";

interface HistoryPoint {
  timestamp?: string;
  time?: string;
  ph?: number | null;
  tds?: number | null;
  temperature?: number | null;
  suhu?: number | null;
  suhu_air?: number | null;
  level_air?: number | null;
  water_level?: number | null;
  [key: string]: any;
}

interface HistoryTabProps {
  historyData: HistoryPoint[];
  isLoading: boolean;
  selectedRange: "1h" | "24h";
  onRangeChange: (range: "1h" | "24h") => void;
  selectedSystem?: HydroSystem;
  onSelectSystem?: (system: HydroSystem) => void;
}

export default function HistoryTab({
  historyData,
  isLoading,
  selectedRange,
  onRangeChange,
  selectedSystem,
  onSelectSystem,
}: HistoryTabProps) {
  const context = useHydroSystem();
  const activeSystem = selectedSystem || context.activeSystem;
  const handleSelect = onSelectSystem || context.setActiveSystem;

  const [activeMetric, setActiveMetric] = useState<"ph" | "tds" | "temperature">("ph");
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExportCsv = () => {
    if (!historyData || historyData.length === 0) {
      alert("Belum ada data telemetri historis untuk diekspor.");
      return;
    }
    setIsExporting(true);

    const plant = activeSystem === "DFT" ? "Pakcoy" : "Selada";
    const headers = ["No", "Timestamp", "Modul Sistem", "Komoditas", "pH Air", "TDS Nutrisi (PPM)", "Suhu Air (C)", "Level Tangki (%)"];
    
    const rows = historyData.map((d, idx) => {
      const timeVal = d.timestamp || d.time || "-";
      const phVal = d.ph !== null && d.ph !== undefined ? Number(d.ph).toFixed(2) : "-";
      const tdsVal = d.tds !== null && d.tds !== undefined ? Math.round(d.tds) : "-";
      const tempVal = d.suhu_air ?? d.temperature ?? "-";
      const levelVal = d.level_air ?? d.water_level ?? "-";
      return [
        idx + 1,
        `"${timeVal}"`,
        activeSystem,
        plant,
        phVal,
        tdsVal,
        tempVal,
        levelVal,
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `HydroSmart_${activeSystem}_${dateStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setIsExporting(false);
    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  // Format data
  const formattedData = historyData.map((d) => {
    let timeLabel = d.time;
    if (!timeLabel && d.timestamp) {
      try {
        const dt = new Date(d.timestamp.replace(" ", "T"));
        timeLabel = dt.toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        });
      } catch {
        timeLabel = d.timestamp;
      }
    }
    return {
      ...d,
      displayTime: timeLabel || "--:--",
      ph: typeof d.ph === "number" ? Number(d.ph.toFixed(2)) : null,
      tds: typeof d.tds === "number" ? Math.round(d.tds) : null,
      temperature:
        typeof d.temperature === "number"
          ? Number(d.temperature.toFixed(1))
          : typeof d.suhu_air === "number"
          ? Number(d.suhu_air.toFixed(1))
          : null,
    };
  });

  // Calculate pure min, max, avg based on actual data
  const metricValues = formattedData
    .map((d) => d[activeMetric])
    .filter((v): v is number => typeof v === "number" && !isNaN(v));

  const minVal = metricValues.length ? Math.min(...metricValues) : null;
  const maxVal = metricValues.length ? Math.max(...metricValues) : null;
  const avgVal = metricValues.length
    ? Number((metricValues.reduce((a, b) => a + b, 0) / metricValues.length).toFixed(2))
    : null;

  const metricConfigs = {
    ph: {
      label: "pH Air",
      unit: "pH",
      color: "#f59e0b",
      gradientFrom: "rgba(245,158,11,0.3)",
      gradientTo: "rgba(245,158,11,0.0)",
      domain: [4.5, 8.5],
      standard: "5.5 - 6.5 pH",
    },
    tds: {
      label: "TDS Nutrisi",
      unit: "PPM",
      color: "#06b6d4",
      gradientFrom: "rgba(6,182,212,0.3)",
      gradientTo: "rgba(6,182,212,0.0)",
      domain: activeSystem === "DFT" ? [500, 1500] : [300, 1100],
      standard: activeSystem === "DFT" ? "800 – 1200 PPM (Pakcoy)" : "560 – 850 PPM (Selada)",
    },
    temperature: {
      label: "Temperatur Air",
      unit: "°C",
      color: "#ef4444",
      gradientFrom: "rgba(239,68,68,0.3)",
      gradientTo: "rgba(239,68,68,0.0)",
      domain: [18, 36],
      standard: activeSystem === "DFT" ? "24 – 28 °C" : "22 – 27 °C",
    },
  };

  const currentConfig = metricConfigs[activeMetric];

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      {/* ─── Header & Filter Waktu [1 Jam] [24 Jam] (Tanpa Switcher Ganda) ─── */}
      <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 bg-[#e8f5e9] dark:bg-[#1b2b1a]"
          >
            <LineChart className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Riwayat Tren Fluktuasi Sensor
              </h2>
              {/* Badge Sistem Terpilih */}
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                  activeSystem === "DFT"
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                    : "bg-[#e0f2f1] dark:bg-[#132c25] text-[#059669] dark:text-[#34d399] border-[#a7f3d0] dark:border-[#1d4d3e]"
                }`}
              >
                {activeSystem === "DFT" ? (
                  <>
                    <Sprout size={12} className="text-[#2e7d32] dark:text-[#4ade80]" />
                    <span>DFT (Pakcoy)</span>
                  </>
                ) : (
                  <>
                    <Layers size={12} className="text-[#059669] dark:text-[#34d399]" />
                    <span>Vertikal (Selada)</span>
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium">
              Grafik telemetri historis dari database probe sensor real-time
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
          {/* Tombol Ekspor CSV */}
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={isExporting}
            title="Unduh seluruh data telemetri ke format CSV (Excel)"
            className="flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer bg-white dark:bg-[#1f2b1e] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c] hover:bg-[#e8f5e9] dark:hover:bg-[#253d24] active:scale-95 shadow-xs"
          >
            {exportSuccess ? (
              <>
                <Check size={14} className="text-[#2e7d32] dark:text-[#4ade80]" />
                <span>Tersimpan!</span>
              </>
            ) : (
              <>
                <Download size={14} />
                <span>Ekspor CSV</span>
              </>
            )}
          </button>

          {/* Kontrol: Filter Waktu dalam Kapsul [1 Jam] [24 Jam] */}
          <div className="flex items-center p-1 rounded-full bg-[#e8f2e6] dark:bg-[#1f2b1e] min-h-[44px]">
            <Clock className="w-3.5 h-3.5 ml-2 mr-1 text-[#2e7d32] dark:text-[#4ade80]" />
            <button
              type="button"
              onClick={() => onRangeChange("1h")}
              className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedRange === "1h"
                  ? "bg-[#2e7d32] text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              1 Jam
            </button>
            <button
              type="button"
              onClick={() => onRangeChange("24h")}
              className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedRange === "24h"
                  ? "bg-[#2e7d32] text-white shadow-xs"
                  : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
              }`}
            >
              24 Jam
            </button>
          </div>
        </div>
      </div>

      {/* ─── Metric Selector Pills ─── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mr-1 flex-shrink-0">
          Parameter:
        </span>
        <button
          type="button"
          onClick={() => setActiveMetric("ph")}
          className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer flex-shrink-0 ${
            activeMetric === "ph"
              ? "bg-[#2e7d32] text-white shadow-xs"
              : "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] hover:bg-[#c8e6c9] dark:hover:bg-[#253d24]"
          }`}
        >
          Potensial Hidrogen (pH Air)
        </button>
        <button
          type="button"
          onClick={() => setActiveMetric("tds")}
          className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer flex-shrink-0 ${
            activeMetric === "tds"
              ? "bg-[#0284c7] text-white shadow-xs"
              : "bg-[#e0f2fe] dark:bg-[#12283a] text-[#0284c7] dark:text-[#38bdf8] hover:bg-[#bae6fd] dark:hover:bg-[#1a3852]"
          }`}
        >
          Total Dissolved Solids (TDS Nutrisi)
        </button>
        <button
          type="button"
          onClick={() => setActiveMetric("temperature")}
          className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer flex-shrink-0 ${
            activeMetric === "temperature"
              ? "bg-[#d97706] text-white shadow-xs"
              : "bg-[#fef3c7] dark:bg-[#2d2210] text-[#d97706] dark:text-[#fbbf24] hover:bg-[#fde68a] dark:hover:bg-[#3d3016]"
          }`}
        >
          Temperatur Air
        </button>
      </div>

      {/* ─── Area Chart / Line Chart Responsif ─── */}
      <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 w-full space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: currentConfig.color }}
            />
            Tren {currentConfig.label} ({selectedRange === "1h" ? "1 Jam Terakhir" : "24 Jam Terakhir"})
          </h3>
          <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Acuan: {currentConfig.standard}</span>
        </div>

        <div className="w-full h-72 sm:h-80 relative">
          {isLoading && (
            <div className="absolute inset-0 bg-white/70 dark:bg-[#182117]/80 backdrop-blur-xs flex items-center justify-center z-10 rounded-2xl">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2e7d32] dark:text-[#4ade80] bg-white dark:bg-[#1f2b1e] border border-[#e5ebd9] dark:border-[#263524] px-4 py-2.5 rounded-full shadow-md">
                <div className="w-4 h-4 border-2 border-[#2e7d32] dark:border-[#4ade80] border-t-transparent rounded-full animate-spin" />
                Memuat data dari sensor...
              </div>
            </div>
          )}

          {metricValues.length === 0 && !isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-zinc-400 dark:text-zinc-500 gap-2">
              <AlertCircle className="w-8 h-8 text-zinc-300 dark:text-zinc-600" />
              <p className="text-sm font-medium">Belum ada riwayat data sensor yang tercatat.</p>
              <p className="text-xs text-zinc-400 dark:text-zinc-500">
                Data akan terisi secara otomatis seiring tersambungnya sensor fisik Raspberry Pi 4.
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id={`gradient-${activeMetric}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentConfig.color} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={currentConfig.color} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f4ea" strokeOpacity={0.4} vertical={false} />
                <XAxis
                  dataKey="displayTime"
                  stroke="#a1a1aa"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "#e5ebd9" }}
                />
                <YAxis
                  stroke={currentConfig.color}
                  fontSize={11}
                  domain={currentConfig.domain}
                  tickCount={6}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={({ active, payload, label }: any) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white dark:bg-[#182117] p-3 shadow-lg rounded-2xl border border-[#e5ebd9] dark:border-[#263524] text-xs">
                          <p className="font-semibold text-zinc-500 dark:text-zinc-400 mb-1">
                            Waktu: {label}
                          </p>
                          <p className="font-black text-base" style={{ color: currentConfig.color }}>
                            {payload[0].value} {currentConfig.unit}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={activeMetric}
                  name={currentConfig.label}
                  stroke={currentConfig.color}
                  strokeWidth={2.4}
                  fillOpacity={1}
                  fill={`url(#gradient-${activeMetric})`}
                  dot={{ r: 2.5, fill: currentConfig.color }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ─── Kotak Ringkasan Statistik di Bawah Grafik Sesuai Contoh Tema ─── */}
      <div>
        <h4
          className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-3"
          style={{ fontFamily: "'Outfit',sans-serif" }}
        >
          Ringkasan Statistik ({currentConfig.label})
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          {/* Nilai Minimum */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5 flex items-center gap-3.5 transition-all">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 bg-[#e0f2fe] dark:bg-[#12283a]"
            >
              <TrendingDown className="w-5 h-5 text-[#0284c7] dark:text-[#38bdf8]" />
            </div>
            <div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Nilai Minimum (Min)</p>
              <p className="text-xl sm:text-2xl font-black text-[#0284c7] dark:text-[#38bdf8] tabular-nums" style={{ fontFamily: "'Outfit',sans-serif" }}>
                {minVal !== null ? `${minVal} ${currentConfig.unit}` : "-"}
              </p>
            </div>
          </div>

          {/* Nilai Rata-rata */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5 flex items-center gap-3.5 transition-all">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 bg-[#e8f5e9] dark:bg-[#1b2b1a]"
            >
              <BarChart2 className="w-5 h-5 text-[#2e7d32] dark:text-[#4ade80]" />
            </div>
            <div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Rata-rata (Avg)</p>
              <p className="text-xl sm:text-2xl font-black text-[#2e7d32] dark:text-[#4ade80] tabular-nums" style={{ fontFamily: "'Outfit',sans-serif" }}>
                {avgVal !== null ? `${avgVal} ${currentConfig.unit}` : "-"}
              </p>
            </div>
          </div>

          {/* Nilai Maksimum */}
          <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5 flex items-center gap-3.5 transition-all">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 bg-[#fee2e2] dark:bg-[#2d1414]"
            >
              <TrendingUp className="w-5 h-5 text-[#dc2626] dark:text-[#f87171]" />
            </div>
            <div>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 font-semibold uppercase tracking-wider">Nilai Maksimum (Max)</p>
              <p className="text-xl sm:text-2xl font-black text-[#dc2626] dark:text-[#f87171] tabular-nums" style={{ fontFamily: "'Outfit',sans-serif" }}>
                {maxVal !== null ? `${maxVal} ${currentConfig.unit}` : "-"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
