// HydroSmart Type Definitions

export type SensorStatus = "normal" | "warning" | "critical" | "offline";
export type PlantPhase = "seedling" | "young" | "juvenile" | "ready";
export type SystemMode = "DFT" | "NFT";
export type ControlSource = "auto" | "manual";
export type DeviceStatus = "online" | "offline";

// ─── User ────────────────────────────────────────────────────
export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
}

// ─── Device ──────────────────────────────────────────────────
export interface Device {
  id: string;
  userId: string;
  name: string;
  location: string;
  pairingCode: string;
  statusOnline: DeviceStatus;
  lastSync: string;
  ipAddress: string;
  firmwareVersion: string;
}

// ─── Sensor Readings ─────────────────────────────────────────
export interface SensorReading {
  id: string;
  deviceId: string;
  timestamp: string;
  ph: number;
  tdsPpm: number;
  temperature: number;
  humidity: number;
  waterLevelCm: number;
  waterLevelPct: number;
}

// ─── Control Settings ────────────────────────────────────────
export interface PlantType {
  id: string;
  name: string;
  nameLatin: string;
  icon: string;
  minPpm: number;
  maxPpm: number;
  optimalPpm: number;
  minPh: number;
  maxPh: number;
  growthDays: number;
  description: string;
}

export interface ControlSettings {
  id: string;
  deviceId: string;
  plantType: PlantType;
  setpointPpm: number;
  modeSystem: SystemMode;
  fuzzyActive: boolean;
  updatedAt: string;
}

// ─── Fuzzy Logic ─────────────────────────────────────────────
export interface FuzzyState {
  errorPpm: number;
  deltaErrorPpm: number;
  outputVolume: number;
  activeRules: FuzzyRule[];
  nutrientAMl: number;
  nutrientBMl: number;
  phUpMl: number;
  phDownMl: number;
}

export interface FuzzyRule {
  condition: string;
  consequence: string;
  weight: number;
  active: boolean;
}

// ─── Control Log ─────────────────────────────────────────────
export interface ControlLog {
  id: string;
  deviceId: string;
  timestamp: string;
  actionType: string;
  nutrientAMl: number;
  nutrientBMl: number;
  phUpMl: number;
  phDownMl: number;
  source: ControlSource;
  notes?: string;
}

// ─── AI Detection ────────────────────────────────────────────
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  label: PlantPhase;
  confidence: number;
}

export interface AIDetection {
  id: string;
  deviceId: string;
  timestamp: string;
  phaseDetected: PlantPhase;
  confidence: number;
  plantCountSeedling: number;
  plantCountYoung: number;
  plantCountJuvenile: number;
  plantCountReady: number;
  imageUrl: string;
  boundingBoxes: BoundingBox[];
}

// ─── Dashboard Summary ───────────────────────────────────────
export interface DashboardSummary {
  latestReading: SensorReading;
  device: Device;
  controlSettings: ControlSettings;
  latestDetection: AIDetection;
  alerts: Alert[];
}

export interface Alert {
  id: string;
  type: "ph" | "tds" | "temperature" | "humidity" | "water" | "harvest";
  severity: "warning" | "critical";
  message: string;
  timestamp: string;
  deviceId: string;
}

// ─── Chart Data ──────────────────────────────────────────────
export interface ChartDataPoint {
  timestamp: string;
  time: string;
  ph?: number;
  tdsPpm?: number;
  temperature?: number;
  humidity?: number;
  waterLevelPct?: number;
}

export type TimeRange = "24h" | "7d" | "30d" | "custom";

// ─── Sensor Config ───────────────────────────────────────────
export interface SensorConfig {
  key: keyof SensorReading;
  label: string;
  unit: string;
  icon: string;
  color: string;
  normalMin: number;
  normalMax: number;
  warningMin: number;
  warningMax: number;
  decimals: number;
}
