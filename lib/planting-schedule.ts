import type { HydroSystemApiKey } from "./hydro-system";

export type CropType = "pakcoy" | "caisim" | "selada";

export interface CropPreset {
  id: CropType;
  name: string;
  shortName: string;
  description: string;
  semaiDays: number;
  hstMin: number;
  hstMax: number;
  hssMin: number;
  hssMax: number;
  targetTotalHss: number;
  speedTag: string;
  recommendedSystem: HydroSystemApiKey;
  nutrientNote: string;
}

export const CROP_PRESETS: Record<CropType, CropPreset> = {
  pakcoy: {
    id: "pakcoy",
    name: "Pakcoy (Sawi Sendok)",
    shortName: "Pakcoy",
    description: "Panen tercepat dengan fase semai 14 hari dan siap panen pada 20–25 HST.",
    semaiDays: 14,
    hstMin: 20,
    hstMax: 25,
    hssMin: 35,
    hssMax: 40,
    targetTotalHss: 38,
    speedTag: "Panen Tercepat",
    recommendedSystem: "DFT",
    nutrientNote: "pH 5.5–6.8 • 800–1200 PPM",
  },
  caisim: {
    id: "caisim",
    name: "Sawi Hijau / Caisim",
    shortName: "Sawi / Caisim",
    description: "Siap dipanen pada usia 25–30 HST setelah 14 hari masa semai awal.",
    semaiDays: 14,
    hstMin: 25,
    hstMax: 30,
    hssMin: 40,
    hssMax: 45,
    targetTotalHss: 42,
    speedTag: "Panen Menengah",
    recommendedSystem: "DFT",
    nutrientNote: "pH 5.8–6.8 • 900–1200 PPM",
  },
  selada: {
    id: "selada",
    name: "Selada (Keriting Hijau)",
    shortName: "Selada",
    description: "Panen terlama (total 45 hari): 14 hari semai + 30–35 HST hingga panen optimal.",
    semaiDays: 14,
    hstMin: 30,
    hstMax: 35,
    hssMin: 44,
    hssMax: 49,
    targetTotalHss: 45,
    speedTag: "Panen Terlama",
    recommendedSystem: "VERTICAL",
    nutrientNote: "pH 5.5–6.5 • 560–850 PPM",
  },
};

export interface CropScheduleItem {
  cropType: CropType;
  sowDate: string; // YYYY-MM-DD (Tanggal Semai / 0 HSS)
  customTotalHss?: number;
}

export interface SystemPlantingSchedule extends CropScheduleItem {
  system?: HydroSystemApiKey;
}

export const DEFAULT_CROP_SCHEDULES: Record<CropType, CropScheduleItem> = {
  pakcoy: {
    cropType: "pakcoy",
    sowDate: "2026-10-15",
    customTotalHss: 38,
  },
  caisim: {
    cropType: "caisim",
    sowDate: "2026-10-20",
    customTotalHss: 42,
  },
  selada: {
    cropType: "selada",
    sowDate: "2026-10-01", // Default 1 Okt -> 15 Nov (45 hari), independen per tanaman
    customTotalHss: 45,
  },
};

export const DEFAULT_SELECTED_CROP_BY_SYSTEM: Record<HydroSystemApiKey, CropType> = {
  DFT: "pakcoy",
  VERTICAL: "selada",
};

const ID_DAYS_FULL = [
  "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu",
];

const ID_MONTHS_FULL = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const ID_MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

/**
 * Parse YYYY-MM-DD strictly at local midnight to avoid UTC timezone shift bugs.
 */
export function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split("-").map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);
  }
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
}

export function formatDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getTodayISO(): string {
  return formatDateISO(new Date());
}

export function addDaysToDate(dateStr: string, days: number): string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatDateISO(d);
}

export function diffDays(targetDateStr: string, baseDateStr: string): number {
  const a = parseLocalDate(targetDateStr).getTime();
  const b = parseLocalDate(baseDateStr).getTime();
  return Math.round((a - b) / 86_400_000);
}

export function formatDateID(dateStr: string, shortMonth = false): string {
  const d = parseLocalDate(dateStr);
  const day = d.getDate();
  const month = shortMonth ? ID_MONTHS_SHORT[d.getMonth()] : ID_MONTHS_FULL[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatDateWithDayID(dateStr: string, shortMonth = true): string {
  const d = parseLocalDate(dateStr);
  const dayName = ID_DAYS_FULL[d.getDay()];
  return `${dayName}, ${formatDateID(dateStr, shortMonth)}`;
}

export function formatDayMonthID(dateStr: string, shortMonth = true): string {
  const d = parseLocalDate(dateStr);
  const day = d.getDate();
  const month = shortMonth ? ID_MONTHS_SHORT[d.getMonth()] : ID_MONTHS_FULL[d.getMonth()];
  return `${day} ${month}`;
}

export interface PlantingMetrics {
  preset: CropPreset;
  sowDate: string;
  nurseryEndDate: string; // sowDate + 13 hari (akhir hari ke-14 masa semai)
  transplantDate: string; // sowDate + 14 hari (14 HSS / 0 HST)
  harvestTargetDate: string; // sowDate + targetTotalHss (misal Selada +45 hari)
  harvestWindowStart: string; // sowDate + hssMin
  harvestWindowEnd: string; // sowDate + hssMax
  totalTargetHss: number;
  totalTargetHst: number;
  rawDiffFromSow: number;
  hss: number; // Hari Setelah Semai
  hst: number; // Hari Setelah Tanam (0 jika masih fase semai < 14 hari)
  isBeforeSow: boolean;
  isNurseryPhase: boolean;
  isHarvestReady: boolean;
  isOverdue: boolean;
  daysUntilTransplant: number;
  daysUntilHarvestTarget: number;
  progressPercent: number;
  phaseLabel: string;
  phaseDetail: string;
  phaseColor: "zinc" | "amber" | "cyan" | "green" | "emerald" | "red";
}

export function calculatePlantingMetrics(
  schedule: CropScheduleItem,
  referenceDateISO: string = getTodayISO()
): PlantingMetrics {
  const preset = CROP_PRESETS[schedule.cropType] || CROP_PRESETS.pakcoy;
  const totalTargetHss = schedule.customTotalHss || preset.targetTotalHss;
  const totalTargetHst = Math.max(1, totalTargetHss - preset.semaiDays);

  const nurseryEndDate = addDaysToDate(schedule.sowDate, Math.max(0, preset.semaiDays - 1));
  const transplantDate = addDaysToDate(schedule.sowDate, preset.semaiDays);
  const harvestTargetDate = addDaysToDate(schedule.sowDate, totalTargetHss);
  const harvestWindowStart = addDaysToDate(schedule.sowDate, preset.hssMin);
  const harvestWindowEnd = addDaysToDate(schedule.sowDate, preset.hssMax);

  const rawDiffFromSow = diffDays(referenceDateISO, schedule.sowDate);
  const isBeforeSow = rawDiffFromSow < 0;
  const hss = Math.max(0, rawDiffFromSow);
  const hst = rawDiffFromSow >= preset.semaiDays ? rawDiffFromSow - preset.semaiDays : 0;

  const isNurseryPhase = rawDiffFromSow >= 0 && rawDiffFromSow < preset.semaiDays;
  const isHarvestReady = rawDiffFromSow >= preset.hssMin && rawDiffFromSow <= preset.hssMax;
  const isOverdue = rawDiffFromSow > preset.hssMax;

  const daysUntilTransplant = Math.max(0, preset.semaiDays - rawDiffFromSow);
  const daysUntilHarvestTarget = totalTargetHss - rawDiffFromSow;
  const progressPercent = isBeforeSow
    ? 0
    : Math.min(100, Math.max(0, Math.round((hss / totalTargetHss) * 100)));

  let phaseLabel = "Terjadwal";
  let phaseDetail = `Jadwal semai dimulai ${Math.abs(rawDiffFromSow)} hari lagi (${formatDateID(schedule.sowDate, true)}).`;
  let phaseColor: PlantingMetrics["phaseColor"] = "zinc";

  if (!isBeforeSow) {
    if (hss < preset.semaiDays) {
      phaseLabel = "Fase Semai (Pembibitan)";
      phaseDetail = `Hari ke-${hss} dari ${preset.semaiDays} hari semai. Pindah tanam ke modul pada ${formatDateID(transplantDate, true)}.`;
      phaseColor = "amber";
    } else if (hst === 0) {
      phaseLabel = "Hari Pindah Tanam (0 HST)";
      phaseDetail = `14 HSS tercapai! Saatnya memindahkan bibit ${preset.shortName} dari tray semai ke modul hidroponik.`;
      phaseColor = "cyan";
    } else if (hst >= 1 && hst <= 10) {
      phaseLabel = "Vegetatif Awal (Adaptasi)";
      phaseDetail = `Usia ${hst} HST (${hss} HSS). Fokus adaptasi akar & stabilitas nutrisi awal.`;
      phaseColor = "green";
    } else if (hss < preset.hssMin) {
      phaseLabel = "Vegetatif Aktif";
      phaseDetail = `Usia ${hst} HST (${hss} HSS). Pertumbuhan daun cepat, target panen ${Math.max(0, daysUntilHarvestTarget)} hari lagi.`;
      phaseColor = "green";
    } else if (hss <= preset.hssMax) {
      phaseLabel = "Fase Dewasa (Siap Panen!)";
      phaseDetail = `Masuk jendela panen optimal ${preset.hstMin}–${preset.hstMax} HST (${preset.hssMin}–${preset.hssMax} HSS).`;
      phaseColor = "emerald";
    } else {
      phaseLabel = "Lewat Masa Panen Optimal";
      phaseDetail = `Sudah ${hss} HSS (${hst} HST). Segera lakukan panen agar kualitas daun tetap segar.`;
      phaseColor = "red";
    }
  }

  return {
    preset,
    sowDate: schedule.sowDate,
    nurseryEndDate,
    transplantDate,
    harvestTargetDate,
    harvestWindowStart,
    harvestWindowEnd,
    totalTargetHss,
    totalTargetHst,
    rawDiffFromSow,
    hss,
    hst,
    isBeforeSow,
    isNurseryPhase,
    isHarvestReady,
    isOverdue,
    daysUntilTransplant,
    daysUntilHarvestTarget,
    progressPercent,
    phaseLabel,
    phaseDetail,
    phaseColor,
  };
}

export type CalendarDayStage =
  | "outside"
  | "sow"
  | "nursery"
  | "transplant"
  | "vegetative"
  | "harvest_window"
  | "harvest_target";

export interface CalendarDayInfo {
  stage: CalendarDayStage;
  hss: number | null;
  hst: number | null;
  label: string;
}

export function getDayStatusOnCalendar(
  dateStr: string,
  schedule: CropScheduleItem
): CalendarDayInfo {
  const preset = CROP_PRESETS[schedule.cropType] || CROP_PRESETS.pakcoy;
  const totalTargetHss = schedule.customTotalHss || preset.targetTotalHss;
  const d = diffDays(dateStr, schedule.sowDate);

  if (d < 0 || d > Math.max(preset.hssMax, totalTargetHss)) {
    return { stage: "outside", hss: null, hst: null, label: "Di luar siklus aktif" };
  }

  const hss = d;
  const hst = d >= preset.semaiDays ? d - preset.semaiDays : 0;

  if (d === 0) {
    return { stage: "sow", hss: 0, hst: 0, label: "Mulai Semai (0 HSS)" };
  }
  if (d < preset.semaiDays) {
    return { stage: "nursery", hss, hst: 0, label: `Fase Semai • ${hss} HSS` };
  }
  if (d === preset.semaiDays) {
    return { stage: "transplant", hss, hst: 0, label: `Pindah Tanam • ${hss} HSS / 0 HST` };
  }
  if (d === totalTargetHss) {
    return { stage: "harvest_target", hss, hst, label: `Target Panen • ${hss} HSS / ${hst} HST` };
  }
  if (d >= preset.hssMin && d <= preset.hssMax) {
    return { stage: "harvest_window", hss, hst, label: `Masa Siap Panen • ${hss} HSS / ${hst} HST` };
  }
  return { stage: "vegetative", hss, hst, label: `Fase Vegetatif • ${hss} HSS / ${hst} HST` };
}

