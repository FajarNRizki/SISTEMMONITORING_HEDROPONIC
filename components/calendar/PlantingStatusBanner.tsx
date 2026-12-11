"use client";

import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Sprout,
  ArrowRight,
  Clock,
  CheckCircle2,
  Leaf,
  AlertTriangle,
} from "lucide-react";
import { usePlantingSchedule } from "@/context/PlantingScheduleContext";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { CROP_PRESETS, CropType, formatDateID, formatDateWithDayID, formatDayMonthID } from "@/lib/planting-schedule";

const PHASE_BADGE_MAP: Record<string, string> = {
  zinc: "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700",
  amber: "bg-[#fff8e1] dark:bg-[#2d2412] text-[#b45309] dark:text-[#fbbf24] border-[#fde68a] dark:border-[#4d3a14]",
  cyan: "bg-[#e0f2fe] dark:bg-[#12283a] text-[#0284c7] dark:text-[#38bdf8] border-[#bae6fd] dark:border-[#1e405e]",
  green: "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]",
  emerald: "bg-[#dcfce7] dark:bg-[#143320] text-[#15803d] dark:text-[#34d399] border-[#86efac] dark:border-[#1f5132]",
  red: "bg-[#fee2e2] dark:bg-[#2d1414] text-[#b91c1c] dark:text-[#f87171] border-[#fca5a5] dark:border-[#4d1f1f]",
};

export default function PlantingStatusBanner() {
  const router = useRouter();
  const { activeSystem } = useHydroSystem();
  const { activeSchedule, activeMetrics, setActiveCrop, setActiveSowDate } = usePlantingSchedule();

  const {
    preset,
    sowDate,
    transplantDate,
    harvestTargetDate,
    totalTargetHss,
    hss,
    hst,
    isBeforeSow,
    isNurseryPhase,
    isHarvestReady,
    isOverdue,
    daysUntilHarvestTarget,
    progressPercent,
    phaseLabel,
    phaseDetail,
    phaseColor,
  } = activeMetrics;

  return (
    <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-4 sm:p-5 transition-all">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Kiri: Info Tanaman, HSS, HST & Progress Siklus */}
        <div className="flex-1 space-y-3 min-w-0">
          {/* Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#e8f5e9] dark:bg-[#1b2b1a] flex items-center justify-center shrink-0">
                <Sprout className="w-4 h-4 text-[#2e7d32] dark:text-[#4ade80]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3
                    className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100"
                    style={{ fontFamily: "'Outfit',sans-serif" }}
                  >
                    Siklus Tanam ({preset.shortName})
                  </h3>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${PHASE_BADGE_MAP[phaseColor]}`}
                  >
                    {isOverdue ? (
                      <AlertTriangle size={11} />
                    ) : isHarvestReady ? (
                      <CheckCircle2 size={11} />
                    ) : (
                      <Leaf size={11} />
                    )}
                    <span>{phaseLabel}</span>
                  </span>
                </div>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate sm:whitespace-normal">
                  {phaseDetail}
                </p>
              </div>
            </div>

            {/* Quick Crop Selector Pills */}
            <div className="flex items-center gap-1 bg-[#f7f9f2] dark:bg-[#131b12] p-1 rounded-full border border-[#e5ebd9] dark:border-[#263524]">
              {(Object.keys(CROP_PRESETS) as CropType[]).map((key) => {
                const c = CROP_PRESETS[key];
                const isSelected = activeSchedule.cropType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCrop(key)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#2e7d32] text-white shadow-2xs"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
                    }`}
                  >
                    {c.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Progress Bar Siklus & Milestone Tanggal */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              <span>
                Semai:{" "}
                <strong className="text-zinc-800 dark:text-zinc-200 sm:hidden">{formatDateID(sowDate, true)}</strong>
                <strong className="text-zinc-800 dark:text-zinc-200 hidden sm:inline">{formatDateWithDayID(sowDate, true)}</strong>
              </span>
              <span className="hidden md:inline">
                Pindah Tanam (14 HSS / 0 HST):{" "}
                <strong className="text-[#0284c7] dark:text-[#38bdf8]">{formatDayMonthID(transplantDate)}</strong>
              </span>
              <span>
                Panen ({totalTargetHss} HSS):{" "}
                <strong className="text-[#2e7d32] dark:text-[#4ade80] sm:hidden">{formatDateID(harvestTargetDate, true)}</strong>
                <strong className="text-[#2e7d32] dark:text-[#4ade80] hidden sm:inline">{formatDateWithDayID(harvestTargetDate, true)}</strong>
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[#f0f4ea] dark:bg-[#131b12] border border-[#e5ebd9] dark:border-[#263524] overflow-hidden relative">
              {/* Marker 14 HSS Semai (proportion of 14/totalTargetHss) */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-amber-400/70 dark:bg-amber-500/60 z-10"
                style={{ left: `${Math.round((preset.semaiDays / totalTargetHss) * 100)}%` }}
                title={`Batas Fase Semai (${preset.semaiDays} HSS)`}
              />
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progressPercent}%`,
                  background: isHarvestReady
                    ? "linear-gradient(90deg, #2e7d32, #10b981)"
                    : isNurseryPhase
                    ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
                    : "linear-gradient(90deg, #0284c7, #2e7d32)",
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[10.5px] text-zinc-400 dark:text-zinc-500">
              <span>
                Semai {preset.semaiDays} hari • Panen {preset.hstMin}–{preset.hstMax} HST ({preset.hssMin}–{preset.hssMax} HSS)
              </span>
              <span className="font-bold text-zinc-600 dark:text-zinc-300">
                {progressPercent}% Siklus ({activeSystem})
              </span>
            </div>
          </div>
        </div>

        {/* Kanan: Kotak Angka HSS, HST, Input Tanggal Semai & Tombol Kalender */}
        <div className="flex flex-wrap sm:flex-nowrap items-stretch gap-2.5 shrink-0">
          {/* HSS Box */}
          <div className="flex-1 sm:w-28 bg-[#f7f9f2] dark:bg-[#131b12] rounded-2xl border border-[#e5ebd9] dark:border-[#263524] px-3 py-2.5 flex flex-col justify-center text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Usia Semai
            </span>
            <div className="flex items-baseline justify-center gap-1 mt-0.5">
              <span
                className="text-xl sm:text-2xl font-black text-[#d97706] dark:text-[#fbbf24] tabular-nums"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                {isBeforeSow ? 0 : hss}
              </span>
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">HSS</span>
            </div>
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
              Target {totalTargetHss} hr
            </span>
          </div>

          {/* HST Box */}
          <div className="flex-1 sm:w-28 bg-[#f7f9f2] dark:bg-[#131b12] rounded-2xl border border-[#e5ebd9] dark:border-[#263524] px-3 py-2.5 flex flex-col justify-center text-center">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Usia Tanam
            </span>
            <div className="flex items-baseline justify-center gap-1 mt-0.5">
              <span
                className="text-xl sm:text-2xl font-black text-[#2e7d32] dark:text-[#4ade80] tabular-nums"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                {isBeforeSow || isNurseryPhase ? 0 : hst}
              </span>
              <span className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400">HST</span>
            </div>
            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
              {isNurseryPhase
                ? `Semai (-${preset.semaiDays - hss} hr)`
                : daysUntilHarvestTarget > 0
                ? `Panen -${daysUntilHarvestTarget} hr`
                : "Masa Panen"}
            </span>
          </div>

          {/* Quick Date & Link Kalender */}
          <div className="w-full sm:w-48 flex flex-col justify-between gap-2">
            <label className="block bg-[#f7f9f2] dark:bg-[#131b12] rounded-xl border border-[#e5ebd9] dark:border-[#263524] px-2.5 py-1.5">
              <span className="text-[9.5px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1">
                <Clock size={10} /> Tanggal Semai
              </span>
              <input
                type="date"
                value={sowDate}
                onChange={(e) => {
                  if (e.target.value) setActiveSowDate(e.target.value);
                }}
                aria-label="Atur tanggal mulai semai"
                title={`Tanggal Semai: ${formatDateID(sowDate)}`}
                className="w-full bg-transparent text-xs font-bold text-zinc-800 dark:text-zinc-200 focus:outline-none cursor-pointer mt-0.5"
              />
            </label>

            <button
              type="button"
              onClick={() => router.push("/calendar")}
              className="w-full px-3 py-2 rounded-xl text-xs font-bold text-white bg-[#2e7d32] hover:bg-[#256628] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-98"
            >
              <CalendarDays size={13} />
              <span>Kalender Tanam</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

