"use client";

import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, X, Bell, Droplets, Thermometer, Waves } from "lucide-react";
import { Alert } from "@/types";

interface AlertBannerProps {
  alerts: Alert[];
  onDismiss?: (id: string) => void;
}

const ALERT_ICONS = {
  ph:          Droplets,
  tds:         Droplets,
  temperature: Thermometer,
  humidity:    Droplets,
  water:       Waves,
  harvest:     Bell,
};

export default function AlertBanner({ alerts, onDismiss }: AlertBannerProps) {
  if (alerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-4">
      <AnimatePresence>
        {alerts.map((alert) => {
          const Icon = ALERT_ICONS[alert.type] || Bell;
          const isCritical = alert.severity === "critical";
          return (
            <motion.div key={alert.id}
              className="flex items-start gap-3 p-3.5 rounded-2xl relative overflow-hidden"
              style={{
                background: isCritical ? "rgba(244,67,54,0.08)" : "rgba(255,152,0,0.08)",
                border: `1px solid ${isCritical ? "rgba(244,67,54,0.25)" : "rgba(255,152,0,0.25)"}`,
              }}
              initial={{ opacity: 0, y: -10, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.97 }}>
              
              {/* Pulse side indicator */}
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
                style={{ background: isCritical ? "#F44336" : "#FF9800" }} />

              <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: isCritical ? "rgba(244,67,54,0.12)" : "rgba(255,152,0,0.12)" }}>
                {isCritical
                  ? <AlertTriangle className="w-4 h-4" style={{ color: "#F44336" }} />
                  : <Icon className="w-4 h-4" style={{ color: "#FF9800" }} />
                }
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider mb-0.5"
                  style={{ color: isCritical ? "#b71c1c" : "#e65100" }}>
                  {isCritical ? "⚠️ Kritis" : "⚡ Peringatan"}
                </p>
                <p className="text-sm" style={{ color: "#1a2e1c" }}>{alert.message}</p>
              </div>

              {onDismiss && (
                <button onClick={() => onDismiss(alert.id)}
                  className="flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-lg opacity-50 hover:opacity-100">
                  <X className="w-3.5 h-3.5" style={{ color: "#1a2e1c" }} />
                </button>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
