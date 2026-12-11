"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

export interface GatewayConfig {
  host: string;
  apiPort: string;
  cameraPort: string;
}

export const DEFAULT_GATEWAY_CONFIG: GatewayConfig = {
  host: "127.0.0.1",
  apiPort: "5000",
  cameraPort: "5001",
};

export const GATEWAY_STORAGE_KEY = "hydrosmart_gateway_config_v2";

export interface GatewayPingResult {
  success: boolean;
  latencyMs?: number;
  message: string;
  targetUrl: string;
}

interface GatewayConfigContextType {
  config: GatewayConfig;
  gatewayUrl: string;
  cameraUrl: string;
  updateConfig: (newConfig: Partial<GatewayConfig>) => void;
  resetToDefault: () => void;
  testConnection: () => Promise<GatewayPingResult>;
  isTesting: boolean;
  connectionStatus: "unknown" | "online" | "offline";
  lastTestedAt: string | null;
  pingLatency: number | null;
}

const GatewayConfigContext = createContext<GatewayConfigContextType | undefined>(undefined);

export function GatewayConfigProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<GatewayConfig>(DEFAULT_GATEWAY_CONFIG);
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<"unknown" | "online" | "offline">("unknown");
  const [lastTestedAt, setLastTestedAt] = useState<string | null>(null);
  const [pingLatency, setPingLatency] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(GATEWAY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.host && parsed.apiPort) {
          setConfig({
            host: parsed.host.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, ""),
            apiPort: parsed.apiPort ? String(parsed.apiPort).trim() : "5000",
            cameraPort: parsed.cameraPort ? String(parsed.cameraPort).trim() : "5001",
          });
        }
      }
    } catch {
      // Fallback
    }
  }, []);

  // In production Raspberry Pi deployment, all requests go through relative paths rewritten by Next.js
  const gatewayUrl = useMemo(() => "/api", []);
  const cameraUrl = useMemo(() => "/video_feed", []);

  const updateConfig = useCallback((newConfig: Partial<GatewayConfig>) => {
    setConfig((prev) => {
      const merged: GatewayConfig = {
        host: (newConfig.host ?? prev.host).trim().replace(/^https?:\/\//, "").replace(/\/.*$/, ""),
        apiPort: String(newConfig.apiPort ?? prev.apiPort).trim(),
        cameraPort: String(newConfig.cameraPort ?? prev.cameraPort).trim(),
      };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(GATEWAY_STORAGE_KEY, JSON.stringify(merged));
        } catch {}
      }
      return merged;
    });
  }, []);

  const resetToDefault = useCallback(() => {
    setConfig(DEFAULT_GATEWAY_CONFIG);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(GATEWAY_STORAGE_KEY);
      } catch {}
    }
  }, []);

  // Live test ping via relative /api/telemetry/latest?system=DFT
  const testConnection = useCallback(async (): Promise<GatewayPingResult> => {
    setIsTesting(true);
    const startTime = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 4000);

      const res = await fetch(`/api/telemetry/latest?system=DFT`, {
        cache: "no-store",
        signal: controller.signal,
      });

      clearTimeout(timeout);
      const latencyMs = Date.now() - startTime;
      const now = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      setLastTestedAt(now);

      if (res.ok || res.status < 500) {
        setConnectionStatus("online");
        setPingLatency(latencyMs);
        return {
          success: true,
          latencyMs,
          message: `Terhubung ke Gateway via Reverse Proxy (${latencyMs}ms)`,
          targetUrl: "/api/telemetry/latest",
        };
      } else {
        setConnectionStatus("offline");
        setPingLatency(null);
        return {
          success: false,
          latencyMs,
          message: `Backend Flask belum merespons (Status: ${res.status})`,
          targetUrl: "/api/telemetry/latest",
        };
      }
    } catch {
      setConnectionStatus("offline");
      setPingLatency(null);
      const now = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      setLastTestedAt(now);
      return {
        success: false,
        message: "Koneksi ke backend 127.0.0.1:5000 offline atau time out",
        targetUrl: "/api/telemetry/latest",
      };
    } finally {
      setIsTesting(false);
    }
  }, []);

  return (
    <GatewayConfigContext.Provider
      value={{
        config,
        gatewayUrl,
        cameraUrl,
        updateConfig,
        resetToDefault,
        testConnection,
        isTesting,
        connectionStatus,
        lastTestedAt,
        pingLatency,
      }}
    >
      {children}
    </GatewayConfigContext.Provider>
  );
}

export function useGatewayConfig() {
  const context = useContext(GatewayConfigContext);
  if (!context) {
    throw new Error("useGatewayConfig must be used within a GatewayConfigProvider");
  }
  return context;
}
