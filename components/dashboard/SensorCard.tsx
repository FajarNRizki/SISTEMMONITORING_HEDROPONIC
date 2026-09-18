"use client";

import { motion } from "framer-motion";
import { Droplets, FlaskConical, Thermometer, Waves, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SensorReading } from "@/types";
import { SENSOR_CONFIGS, getStatus } from "@/lib/mock-data";

const ICONS = {
  droplets:      Droplets,
  "flask-conical": FlaskConical,
  thermometer:   Thermometer,
  "cloud-rain":  Droplets,
  waves:         Waves,
};

interface SensorCardProps {
  sensorKey: string;
  value: number | undefined;
  prevValue?: number;
  index?: number;
}

export default function SensorCard({ sensorKey, value, prevValue, index = 0 }: SensorCardProps) {
  const config = SENSOR_CONFIGS.find(c => c.key === sensorKey);
  if (!config || value === undefined) return <SensorCardSkeleton />;

  const status = getStatus(value, config);
  const diff = prevValue !== undefined ? value - prevValue : 0;

  const statusColors = {
    normal:   { bg: "rgba(76,175,47,0.08)",   border: "rgba(76,175,47,0.25)",  text: "#2E7D32", dot: "#4CAF2F" },
    warning:  { bg: "rgba(255,152,0,0.08)",   border: "rgba(255,152,0,0.25)",  text: "#e65100", dot: "#FF9800" },
    critical: { bg: "rgba(244,67,54,0.08)",   border: "rgba(244,67,54,0.25)",  text: "#b71c1c", dot: "#F44336" },
  };

  const colors = statusColors[status];
  const IconComp = ICONS[config.icon as keyof typeof ICONS] || Droplets;

  return (
    <motion.div
      className="glass-card p-4 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      style={{ border: `1px solid ${colors.border}` }}>
      
      {/* Status glow background */}
      <div className="absolute inset-0 opacity-30 pointer-events-none"
        style={{ background: `radial-gradient(circle at top right, ${colors.dot}22, transparent 70%)` }} />

      <div className="flex items-start justify-between mb-3 relative">
        {/* Icon */}
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: `${colors.dot}20` }}>
          <IconComp className="w-5 h-5" style={{ color: colors.dot }} />
        </div>

        {/* Status dot */}
        <div className="flex items-center gap-1.5">
          <div className="pulse-dot" style={{
            background: colors.dot,
            animation: status === "normal" ? "pulseDot 2s ease-in-out infinite" :
                       status === "critical" ? "pulseDotRed 1.5s ease-in-out infinite" : "none",
          }} />
          <span className={cn("badge text-xs", `badge-${status}`)}>{
            status === "normal" ? "Normal" : status === "warning" ? "Peringatan" : "Kritis"
          }</span>
        </div>
      </div>

      {/* Value */}
      <div className="flex items-end gap-1 mb-1">
        <motion.span className="text-3xl font-black leading-none"
          style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}
          key={value}
          initial={{ scale: 1.1, color: colors.dot }}
          animate={{ scale: 1, color: "#1a2e1c" }}
          transition={{ duration: 0.4 }}>
          {config.decimals > 0 ? value.toFixed(config.decimals) : Math.round(value)}
        </motion.span>
        {config.unit && (
          <span className="text-base font-medium mb-1" style={{ color: "#7a9c70" }}>{config.unit}</span>
        )}
      </div>

      {/* Label & trend */}
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold" style={{ color: "#4a6741" }}>{config.label}</p>
        <div className="flex items-center gap-1">
          {Math.abs(diff) < 0.01 ? (
            <Minus className="w-3 h-3" style={{ color: "#9e9e9e" }} />
          ) : diff > 0 ? (
            <TrendingUp className="w-3 h-3" style={{ color: "#4CAF2F" }} />
          ) : (
            <TrendingDown className="w-3 h-3" style={{ color: "#F44336" }} />
          )}
          {Math.abs(diff) >= 0.01 && (
            <span className="text-xs font-medium" style={{ color: diff > 0 ? "#4CAF2F" : "#F44336" }}>
              {diff > 0 ? "+" : ""}{config.decimals > 0 ? diff.toFixed(config.decimals) : Math.round(diff)}
            </span>
          )}
        </div>
      </div>

      {/* Range bar */}
      <div className="mt-3">
        <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.06)" }}>
          <div className="h-full rounded-full transition-all duration-1000"
            style={{
              width: `${Math.min(100, Math.max(0, ((value - config.warningMin) / (config.warningMax - config.warningMin)) * 100))}%`,
              background: `linear-gradient(90deg, ${colors.dot}, ${colors.dot}99)`,
            }} />
        </div>
        <div className="flex justify-between text-xs mt-1" style={{ color: "#a0b8a0" }}>
          <span>{config.warningMin}{config.unit}</span>
          <span>{config.warningMax}{config.unit}</span>
        </div>
      </div>
    </motion.div>
  );
}

function SensorCardSkeleton() {
  return (
    <div className="glass-card p-4 space-y-3">
      <div className="skeleton h-10 w-10 rounded-xl" />
      <div className="skeleton h-8 w-24 rounded-lg" />
      <div className="skeleton h-4 w-16 rounded" />
    </div>
  );
}
