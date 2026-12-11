// ─── IoT Gateway Telemetry Types ─────────────────────────────
// Data structures matching the Raspberry Pi Flask backend API

export interface TelemetryData {
  id?: number;
  timestamp?: string;
  node_id?: string;
  ph: number | null;
  tds: number | null;
  water_level: number | null;
  temperature: number | null;
  humidity: number | null;
  pump_status: string | null;
  yolo_status: string | null;
}

export type NodeType = 'dft' | 'vertikal';

export interface GatewayConfig {
  baseUrl: string;
  cameraUrl: string;
  pollingInterval: number;
}

// ─── RELATIVE PATHS — no hardcoded IP ──────────────────────
// In production, Next.js API routes or a reverse proxy map these to the backend.
// During local dev, set NEXT_PUBLIC_GATEWAY_URL in .env.local if needed.
export const GATEWAY_CONFIG: GatewayConfig = {
  baseUrl: process.env.NEXT_PUBLIC_GATEWAY_URL || '',
  cameraUrl: process.env.NEXT_PUBLIC_CAMERA_URL || '/video_feed',
  pollingInterval: 3000,
};

// Sensor threshold configurations for status indicators
export interface SensorThreshold {
  key: keyof TelemetryData;
  label: string;
  unit: string;
  idealMin: number;
  idealMax: number;
  color: string;
  icon: string;
}

export const SENSOR_THRESHOLDS: SensorThreshold[] = [
  { key: 'ph',          label: 'pH Air',          unit: 'pH',   idealMin: 5.5,  idealMax: 6.5,  color: '#f59e0b', icon: 'droplets' },
  { key: 'tds',         label: 'Nutrisi (TDS)',   unit: 'PPM',  idealMin: 800,  idealMax: 1200, color: '#06b6d4', icon: 'flask-conical' },
  { key: 'water_level', label: 'Ketinggian Air',  unit: '%',    idealMin: 40,   idealMax: 100,  color: '#3b82f6', icon: 'waves' },
  { key: 'temperature', label: 'Suhu Lingkungan', unit: '°C',   idealMin: 24,   idealMax: 28,   color: '#ef4444', icon: 'thermometer' },
  { key: 'humidity',    label: 'Kelembapan',      unit: '% RH', idealMin: 60,   idealMax: 80,   color: '#818cf8', icon: 'cloud' },
];
