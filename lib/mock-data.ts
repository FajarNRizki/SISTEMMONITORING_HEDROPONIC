import {
  SensorReading,
  Device,
  ControlSettings,
  ControlLog,
  AIDetection,
  Alert,
  ChartDataPoint,
  FuzzyState,
  FuzzyRule,
  PlantType,
  BoundingBox,
  PlantPhase,
} from "@/types";
import { subHours, subDays, format, addMinutes } from "date-fns";

// ─── Helpers ─────────────────────────────────────────────────
const rand = (min: number, max: number, decimals = 2): number =>
  parseFloat((Math.random() * (max - min) + min).toFixed(decimals));

const seededRand = (seed: number, min: number, max: number, decimals = 2): number => {
  const x = Math.sin(seed) * 10000;
  const r = x - Math.floor(x);
  return parseFloat((r * (max - min) + min).toFixed(decimals));
};

// ─── Plant Types ─────────────────────────────────────────────
export const PLANT_TYPES: PlantType[] = [
  { id: "pakcoy",  name: "Pakcoy",    nameLatin: "Brassica rapa chinensis", icon: "🥬", minPpm: 800,  maxPpm: 1400, optimalPpm: 1100, minPh: 6.0, maxPh: 7.0, growthDays: 30, description: "Tanaman sayuran hijau yang tumbuh cepat, cocok untuk pemula hidroponik." },
  { id: "bayam",   name: "Bayam",     nameLatin: "Amaranthus hybridus",     icon: "🌿", minPpm: 1200, maxPpm: 1800, optimalPpm: 1500, minPh: 6.0, maxPh: 7.0, growthDays: 25, description: "Kaya zat besi, tumbuh cepat dalam sistem DFT dengan nutrisi optimal." },
  { id: "selada",  name: "Selada",    nameLatin: "Lactuca sativa",          icon: "🥗", minPpm: 600,  maxPpm: 1200, optimalPpm: 900,  minPh: 5.8, maxPh: 6.5, growthDays: 35, description: "Sayuran populer hidroponik, membutuhkan nutrisi sedang dan pH stabil." },
  { id: "seledri", name: "Seledri",   nameLatin: "Apium graveolens",        icon: "🌱", minPpm: 1400, maxPpm: 1800, optimalPpm: 1600, minPh: 6.0, maxPh: 7.0, growthDays: 60, description: "Memerlukan nutrisi tinggi dan waktu panen lebih lama." },
  { id: "kangkung",name: "Kangkung",  nameLatin: "Ipomoea aquatica",        icon: "🥦", minPpm: 1200, maxPpm: 1800, optimalPpm: 1400, minPh: 5.5, maxPh: 7.0, growthDays: 30, description: "Tumbuh sangat cepat dan tahan terhadap variasi nutrisi." },
  { id: "sawi",    name: "Sawi",      nameLatin: "Brassica juncea",         icon: "🌾", minPpm: 1000, maxPpm: 1600, optimalPpm: 1300, minPh: 6.0, maxPh: 7.0, growthDays: 30, description: "Sayuran hijau bergizi dengan pertumbuhan yang konsisten." },
  { id: "tomat",   name: "Tomat Ceri",nameLatin: "Solanum lycopersicum",    icon: "🍅", minPpm: 2000, maxPpm: 3000, optimalPpm: 2500, minPh: 5.8, maxPh: 6.5, growthDays: 90, description: "Memerlukan nutrisi paling tinggi, cocok untuk sistem maju." },
];

// ─── Mock Devices ─────────────────────────────────────────────
export const MOCK_DEVICES: Device[] = [
  { id: "dev-001", userId: "user-001", name: "Instalasi DFT Utama", location: "Greenhouse A", pairingCode: "H3Y4R0", statusOnline: "online",  lastSync: new Date().toISOString(), ipAddress: "192.168.1.101", firmwareVersion: "v2.4.1" },
  { id: "dev-002", userId: "user-001", name: "Instalasi DFT Cadangan", location: "Greenhouse B", pairingCode: "SM4R7P", statusOnline: "offline", lastSync: subHours(new Date(), 3).toISOString(), ipAddress: "192.168.1.102", firmwareVersion: "v2.3.8" },
];

// ─── Generate Sensor Reading ──────────────────────────────────
export const generateSensorReading = (deviceId: string, timestamp?: Date): SensorReading => {
  const now = timestamp || new Date();
  const hour = now.getHours();
  // Temperature varies with time of day
  const tempBase = 24 + Math.sin((hour - 6) * Math.PI / 12) * 4;

  return {
    id: `sr-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
    deviceId,
    timestamp: now.toISOString(),
    ph:             rand(5.8, 7.2),
    tdsPpm:         rand(900, 1400, 0),
    temperature:    parseFloat((tempBase + rand(-1.5, 1.5)).toFixed(1)),
    humidity:       rand(65, 88, 1),
    waterLevelCm:   rand(12, 22, 1),
    waterLevelPct:  rand(55, 95, 0),
  };
};

// ─── Generate Sensor History ──────────────────────────────────
export const generateSensorHistory = (
  deviceId: string,
  hours: number,
  intervalMinutes = 15
): SensorReading[] => {
  const readings: SensorReading[] = [];
  const now = new Date();
  const totalPoints = Math.floor((hours * 60) / intervalMinutes);

  let ph = 6.5, tds = 1100, temp = 26, hum = 75, water = 80;

  for (let i = totalPoints; i >= 0; i--) {
    const ts = subHours(now, 0);
    ts.setMinutes(ts.getMinutes() - i * intervalMinutes);
    const hour = ts.getHours();
    const tempCycle = 24 + Math.sin((hour - 6) * Math.PI / 12) * 4;

    // Realistic drift + small noise
    ph      = Math.max(5.5, Math.min(8.0, ph      + rand(-0.05, 0.05)));
    tds     = Math.max(600, Math.min(2000,tds     + rand(-20,   20   )));
    temp    = Math.max(18,  Math.min(35,  tempCycle + rand(-0.5, 0.5)));
    hum     = Math.max(50,  Math.min(98,  hum     + rand(-1,    1   )));
    water   = Math.max(30,  Math.min(100, water   + rand(-0.5, 0.3  )));

    readings.push({
      id:            `sr-hist-${i}`,
      deviceId,
      timestamp:     ts.toISOString(),
      ph:            parseFloat(ph.toFixed(2)),
      tdsPpm:        Math.round(tds),
      temperature:   parseFloat(temp.toFixed(1)),
      humidity:      parseFloat(hum.toFixed(1)),
      waterLevelCm:  parseFloat((water * 0.25).toFixed(1)),
      waterLevelPct: Math.round(water),
    });
  }
  return readings;
};

// ─── Chart-ready data ────────────────────────────────────────
export const toChartData = (readings: SensorReading[]): ChartDataPoint[] =>
  readings.map((r) => ({
    timestamp: r.timestamp,
    time:      format(new Date(r.timestamp), "HH:mm"),
    ph:        r.ph,
    tdsPpm:    r.tdsPpm,
    temperature: r.temperature,
    humidity:  r.humidity,
    waterLevelPct: r.waterLevelPct,
  }));

// ─── Control Settings ─────────────────────────────────────────
export const MOCK_CONTROL_SETTINGS: ControlSettings = {
  id: "cs-001",
  deviceId: "dev-001",
  plantType: PLANT_TYPES[0],
  setpointPpm: 1100,
  modeSystem: "DFT",
  fuzzyActive: true,
  updatedAt: new Date().toISOString(),
};

// ─── Fuzzy Logic State ────────────────────────────────────────
export const generateFuzzyState = (currentPpm: number, setpointPpm: number): FuzzyState => {
  const errorPpm = setpointPpm - currentPpm;
  const deltaErrorPpm = rand(-30, 30);

  const getLabel = (err: number) => {
    if (err > 100)  return "NB";
    if (err > 30)   return "NS";
    if (err > -30)  return "ZE";
    if (err > -100) return "PS";
    return "PB";
  };

  const getDeltaLabel = (delta: number) => {
    if (delta > 15)  return "NB";
    if (delta > 5)   return "NS";
    if (delta > -5)  return "ZE";
    if (delta > -15) return "PS";
    return "PB";
  };

  const errLabel   = getLabel(errorPpm);
  const deltaLabel = getDeltaLabel(deltaErrorPpm);

  // Crisp output (simplified defuzzification)
  const outputMap: Record<string, number> = { NB: 50, NS: 30, ZE: 10, PS: 5, PB: 0 };
  const outputVolume = Math.max(0, outputMap[errLabel] + rand(-5, 5));

  const rules: FuzzyRule[] = [
    { condition: `IF error = ${errLabel} AND deltaError = ${deltaLabel}`, consequence: `THEN output = ${errLabel === "NB" ? "HIGH" : errLabel === "NS" ? "MEDIUM" : errLabel === "ZE" ? "LOW" : "VERY_LOW"}`, weight: 0.85, active: true },
    { condition: `IF error = ZE AND deltaError = NS`, consequence: "THEN output = MAINTENANCE", weight: 0.65, active: errLabel === "ZE" },
    { condition: `IF error = PS AND deltaError = ZE`, consequence: "THEN output = STOP", weight: 0.45, active: false },
  ];

  return {
    errorPpm: parseFloat(errorPpm.toFixed(1)),
    deltaErrorPpm: parseFloat(deltaErrorPpm.toFixed(1)),
    outputVolume: parseFloat(outputVolume.toFixed(1)),
    activeRules: rules,
    nutrientAMl: parseFloat((outputVolume * 0.6).toFixed(1)),
    nutrientBMl: parseFloat((outputVolume * 0.4).toFixed(1)),
    phUpMl:   currentPpm < 6.0 ? rand(0.5, 2.5) : 0,
    phDownMl: currentPpm > 7.0 ? rand(0.5, 2.0) : 0,
  };
};

// ─── Control Logs ─────────────────────────────────────────────
export const generateControlLogs = (deviceId: string, count = 20): ControlLog[] => {
  const actions = ["Dosis Nutrisi A+B", "Koreksi pH Up", "Koreksi pH Down", "Pompa Manual", "Kalibrasi Sensor"];
  return Array.from({ length: count }, (_, i) => {
    const isAuto = Math.random() > 0.35;
    const actionType = actions[Math.floor(Math.random() * actions.length)];
    return {
      id:          `cl-${i}`,
      deviceId,
      timestamp:   subHours(new Date(), i * 0.8).toISOString(),
      actionType,
      nutrientAMl: isAuto ? rand(5, 40, 1) : 0,
      nutrientBMl: isAuto ? rand(3, 25, 1) : 0,
      phUpMl:      actionType.includes("pH Up")   ? rand(0.5, 3) : 0,
      phDownMl:    actionType.includes("pH Down")  ? rand(0.5, 2) : 0,
      source:      isAuto ? "auto" : "manual",
      notes:       isAuto ? "Kontrol fuzzy otomatis" : "Override manual oleh operator",
    };
  });
};

// ─── AI Detections ────────────────────────────────────────────
const PHASE_IMAGES = [
  "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=640&q=80",
  "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=640&q=80",
  "https://images.unsplash.com/photo-1585664811087-47f65abbad64?w=640&q=80",
  "https://images.unsplash.com/photo-1534710961216-75c88202f43e?w=640&q=80",
  "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=640&q=80",
  "https://images.unsplash.com/photo-1550527882-b71dea5f8089?w=640&q=80",
];

const generateBoundingBoxes = (): BoundingBox[] => {
  const phases: PlantPhase[] = ["seedling", "young", "juvenile", "ready"];
  const count = Math.floor(Math.random() * 6) + 3;
  return Array.from({ length: count }, (_, i) => ({
    x:          rand(5, 70, 0),
    y:          rand(5, 70, 0),
    width:      rand(10, 22, 0),
    height:     rand(10, 22, 0),
    label:      phases[Math.floor(Math.random() * phases.length)],
    confidence: rand(0.78, 0.99),
  }));
};

export const generateAIDetections = (deviceId: string, count = 12): AIDetection[] => {
  return Array.from({ length: count }, (_, i) => {
    const seedling  = Math.floor(Math.random() * 8);
    const young     = Math.floor(Math.random() * 12);
    const juvenile  = Math.floor(Math.random() * 10);
    const ready     = Math.floor(Math.random() * 6);
    const total     = seedling + young + juvenile + ready;
    const dominant  = [seedling, young, juvenile, ready].indexOf(Math.max(seedling, young, juvenile, ready));
    const phases: PlantPhase[] = ["seedling", "young", "juvenile", "ready"];

    return {
      id:                  `det-${i}`,
      deviceId,
      timestamp:           subHours(new Date(), i * 2).toISOString(),
      phaseDetected:       phases[dominant],
      confidence:          rand(0.82, 0.98),
      plantCountSeedling:  seedling,
      plantCountYoung:     young,
      plantCountJuvenile:  juvenile,
      plantCountReady:     ready,
      imageUrl:            PHASE_IMAGES[i % PHASE_IMAGES.length],
      boundingBoxes:       generateBoundingBoxes(),
    };
  });
};

// ─── Alerts ───────────────────────────────────────────────────
export const generateAlerts = (reading: SensorReading, deviceId: string): Alert[] => {
  const alerts: Alert[] = [];
  if (reading.ph < 5.5 || reading.ph > 7.5) {
    alerts.push({ id: "a-1", type: "ph", severity: reading.ph < 5.0 || reading.ph > 8.0 ? "critical" : "warning", message: `pH ${reading.ph} — ${reading.ph < 6.0 ? "terlalu asam, tambahkan pH Up" : "terlalu basa, tambahkan pH Down"}`, timestamp: new Date().toISOString(), deviceId });
  }
  if (reading.tdsPpm < 700 || reading.tdsPpm > 1800) {
    alerts.push({ id: "a-2", type: "tds", severity: "warning", message: `TDS ${reading.tdsPpm} ppm — ${reading.tdsPpm < 700 ? "nutrisi terlalu encer" : "nutrisi terlalu pekat"}`, timestamp: new Date().toISOString(), deviceId });
  }
  if (reading.waterLevelPct < 30) {
    alerts.push({ id: "a-3", type: "water", severity: "critical", message: `Level air ${reading.waterLevelPct}% — segera isi tangki air!`, timestamp: new Date().toISOString(), deviceId });
  }
  if (reading.temperature > 32) {
    alerts.push({ id: "a-4", type: "temperature", severity: "warning", message: `Suhu ${reading.temperature}°C — terlalu tinggi untuk pertumbuhan optimal`, timestamp: new Date().toISOString(), deviceId });
  }
  return alerts;
};

// ─── Sensor configs for UI ────────────────────────────────────
export const SENSOR_CONFIGS = [
  { key: "ph",            label: "pH",           unit: "",    color: "#4CAF2F", normalMin: 5.5,  normalMax: 7.5, warningMin: 5.0, warningMax: 8.0, decimals: 2, icon: "droplets"        },
  { key: "tdsPpm",        label: "TDS",          unit: "ppm", color: "#2196F3", normalMin: 600,  normalMax: 1800,warningMin: 400, warningMax: 2200,decimals: 0, icon: "flask-conical"   },
  { key: "temperature",   label: "Suhu",         unit: "°C",  color: "#FF9800", normalMin: 18,   normalMax: 32,  warningMin: 15,  warningMax: 35,  decimals: 1, icon: "thermometer"     },
  { key: "humidity",      label: "Kelembaban",   unit: "%",   color: "#00BCD4", normalMin: 50,   normalMax: 95,  warningMin: 40,  warningMax: 98,  decimals: 1, icon: "cloud-rain"      },
  { key: "waterLevelPct", label: "Level Air",    unit: "%",   color: "#3F51B5", normalMin: 30,   normalMax: 100, warningMin: 20,  warningMax: 100, decimals: 0, icon: "waves"           },
];

export const getStatus = (value: number, config: typeof SENSOR_CONFIGS[0]): "normal" | "warning" | "critical" => {
  if (value < config.warningMin || value > config.warningMax)  return "critical";
  if (value < config.normalMin  || value > config.normalMax)   return "warning";
  return "normal";
};

export const PHASE_LABELS: Record<PlantPhase, string> = {
  seedling: "Bibit / Tunas",
  young:    "Muda",
  juvenile: "Remaja",
  ready:    "Siap Panen",
};

export const PHASE_COLORS: Record<PlantPhase, string> = {
  seedling: "#AED6F1",
  young:    "#82E0AA",
  juvenile: "#F9E79F",
  ready:    "#F1948A",
};
