"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Area, AreaChart,
} from "recharts";
import { generateSensorHistory, toChartData, SENSOR_CONFIGS } from "@/lib/mock-data";
import { TimeRange } from "@/types";
import { LineChart as LineIcon, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const TIME_RANGES: { label: string; value: TimeRange; hours: number }[] = [
  { label: "24 Jam",  value: "24h", hours: 24  },
  { label: "7 Hari",  value: "7d",  hours: 168 },
  { label: "30 Hari", value: "30d", hours: 720 },
];

const SENSOR_TABS = [
  { key: "ph",            label: "pH",         color: "#4CAF2F", unit: ""     },
  { key: "tdsPpm",        label: "TDS",        color: "#2196F3", unit: " ppm" },
  { key: "temperature",   label: "Suhu",       color: "#FF9800", unit: "°C"  },
  { key: "humidity",      label: "Kelembaban", color: "#00BCD4", unit: "%"   },
  { key: "waterLevelPct", label: "Air",        color: "#3F51B5", unit: "%"   },
];

const CustomTooltip = ({ active, payload, label, unit }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-2.5 text-xs shadow-lg border-0">
      <p className="font-semibold mb-1" style={{ color: "#4a6741" }}>{label}</p>
      <p className="text-lg font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
        {typeof payload[0]?.value === "number" ? payload[0].value.toFixed(2) : payload[0]?.value}{unit}
      </p>
    </div>
  );
};

export default function MonitoringPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>("24h");
  const [activeSensor, setActiveSensor] = useState(SENSOR_TABS[0]);

  const hours = TIME_RANGES.find(r => r.value === timeRange)?.hours ?? 24;
  const history = generateSensorHistory("dev-001", hours, hours <= 24 ? 15 : hours <= 168 ? 60 : 360);
  const chartData = toChartData(history);

  const values = chartData.map(d => (d as any)[activeSensor.key] as number).filter(Boolean);
  const min  = Math.min(...values);
  const max  = Math.max(...values);
  const avg  = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  const last = values[values.length - 1] ?? 0;
  const config = SENSOR_CONFIGS.find(c => c.key === activeSensor.key);

  return (
    <div className="page-container max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
          Monitoring Sensor
        </h2>
        <p className="text-sm" style={{ color: "#7a9c70" }}>Data real-time & historis sistem hidroponik</p>
      </motion.div>

      {/* Sensor Tabs */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
        {SENSOR_TABS.map((s) => (
          <button key={s.key}
            onClick={() => setActiveSensor(s)}
            className={cn("flex-shrink-0 px-3 py-1.5 rounded-xl text-sm font-semibold transition-all",
              activeSensor.key === s.key ? "text-white shadow-md" : "hover:opacity-80")}
            style={{
              background: activeSensor.key === s.key ? s.color : `${s.color}18`,
              color: activeSensor.key === s.key ? "white" : s.color,
            }}>
            {s.label}
          </button>
        ))}
      </div>

      {/* Time Range */}
      <div className="flex gap-2 mb-5">
        {TIME_RANGES.map(({ label, value }) => (
          <button key={value}
            onClick={() => setTimeRange(value)}
            className={cn("flex-1 py-2 rounded-xl text-xs font-semibold transition-all",
              timeRange === value ? "text-white" : "")}
            style={{
              background: timeRange === value ? "#4CAF2F" : "rgba(76,175,47,0.08)",
              color: timeRange === value ? "white" : "#4a6741",
            }}>
            {label}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        {[
          { label: "Sekarang", value: last.toFixed(2),          color: activeSensor.color },
          { label: "Min",      value: min.toFixed(2),           color: "#3F51B5"          },
          { label: "Max",      value: max.toFixed(2),           color: "#F44336"          },
          { label: "Rata-rata",value: avg.toFixed(2),           color: "#FF9800"          },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card p-3 text-center">
            <p className="text-xs mb-1" style={{ color: "#7a9c70" }}>{label}</p>
            <p className="text-lg font-black leading-none" style={{ fontFamily: "'Outfit',sans-serif", color }}>
              {value}
            </p>
            <p className="text-xs mt-0.5" style={{ color: "#a0b8a0" }}>{activeSensor.unit}</p>
          </div>
        ))}
      </div>

      {/* Chart */}
      <motion.div className="glass-card p-4 mb-5"
        key={`${activeSensor.key}-${timeRange}`}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-3 h-3 rounded-full" style={{ background: activeSensor.color }} />
          <p className="font-semibold text-sm" style={{ color: "#1a2e1c" }}>
            {activeSensor.label} {activeSensor.unit && `(${activeSensor.unit.trim()})`}
          </p>
          <Clock className="w-3.5 h-3.5 ml-auto" style={{ color: "#a0b8a0" }} />
          <span className="text-xs" style={{ color: "#a0b8a0" }}>{TIME_RANGES.find(r=>r.value===timeRange)?.label}</span>
        </div>

        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
            <defs>
              <linearGradient id={`gradient-${activeSensor.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={activeSensor.color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={activeSensor.color} stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(76,175,47,0.08)" />
            <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#a0b8a0" }} tickLine={false} axisLine={false}
              interval={Math.floor(chartData.length / 5)} />
            <YAxis tick={{ fontSize: 10, fill: "#a0b8a0" }} tickLine={false} axisLine={false}
              domain={["auto", "auto"]} />
            <Tooltip content={<CustomTooltip unit={activeSensor.unit} />} />
            {config && (
              <>
                <ReferenceLine y={config.normalMin} stroke={`${activeSensor.color}60`} strokeDasharray="4 4" />
                <ReferenceLine y={config.normalMax} stroke={`${activeSensor.color}60`} strokeDasharray="4 4" />
              </>
            )}
            <Area type="monotone" dataKey={activeSensor.key}
              stroke={activeSensor.color} strokeWidth={2}
              fill={`url(#gradient-${activeSensor.key})`}
              dot={false} activeDot={{ r: 5, fill: activeSensor.color }} />
          </AreaChart>
        </ResponsiveContainer>

        {config && (
          <div className="flex items-center justify-center gap-4 mt-2">
            <div className="flex items-center gap-1.5">
              <div className="w-6 h-0.5 border-t-2 border-dashed" style={{ borderColor: `${activeSensor.color}80` }} />
              <span className="text-xs" style={{ color: "#a0b8a0" }}>Batas normal ({config.normalMin}–{config.normalMax}{activeSensor.unit})</span>
            </div>
          </div>
        )}
      </motion.div>

      {/* All sensors mini grid */}
      <p className="section-header mb-3">
        <LineIcon className="w-4 h-4" style={{ color: "#4CAF2F" }} />
        Semua Parameter
      </p>

      <div className="space-y-2">
        {SENSOR_TABS.map((s, i) => {
          const sVals = chartData.map(d => (d as any)[s.key] as number).filter(Boolean);
          const sLast = sVals[sVals.length - 1] ?? 0;
          const sCfg  = SENSOR_CONFIGS.find(c => c.key === s.key);
          const sStatus = sCfg ? (sLast < sCfg.warningMin || sLast > sCfg.warningMax ? "critical" : sLast < sCfg.normalMin || sLast > sCfg.normalMax ? "warning" : "normal") : "normal";
          return (
            <motion.button key={s.key}
              className="glass-card w-full p-3 flex items-center gap-3 text-left"
              onClick={() => setActiveSensor(s)}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
              <div className="w-2 h-8 rounded-full" style={{ background: s.color }} />
              <div className="flex-1">
                <p className="font-semibold text-sm" style={{ color: "#1a2e1c" }}>{s.label}</p>
                <p className="text-xs" style={{ color: "#7a9c70" }}>
                  {sCfg ? `Normal: ${sCfg.normalMin}–${sCfg.normalMax}${s.unit}` : ""}
                </p>
              </div>
              <div className="text-right">
                <p className="font-black text-lg" style={{ fontFamily: "'Outfit',sans-serif", color: s.color }}>
                  {sLast.toFixed(sCfg?.decimals ?? 1)}{s.unit}
                </p>
                <span className={`badge badge-${sStatus} text-xs`}>
                  {sStatus === "normal" ? "Normal" : sStatus === "warning" ? "Peringatan" : "Kritis"}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
