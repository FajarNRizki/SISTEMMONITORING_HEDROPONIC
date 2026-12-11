"use client";

import { useState } from "react";
import {
  Droplets,
  FlaskConical,
  Power,
  Waves,
  SlidersHorizontal,
  Layers,
  Sprout,
  Lock,
} from "lucide-react";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { useAuthRole } from "@/context/AuthRoleContext";

interface ControlTabProps {
  levelAir: number | null | undefined;
  valveWater: boolean; // Solenoid Valve Pengisian Air Bersih
  pumpNutrient?: boolean; // Fallback legacy
  pumpNutrientA?: boolean; // Pompa Peristaltik Nutrisi A
  pumpNutrientB?: boolean; // Pompa Peristaltik Nutrisi B
  pumpCirculation?: boolean; // Deprecated
  onToggleValveWater: (state: boolean) => Promise<void> | void;
  onTogglePumpNutrient?: (state: boolean) => Promise<void> | void;
  onTogglePumpNutrientA?: (state: boolean) => Promise<void> | void;
  onTogglePumpNutrientB?: (state: boolean) => Promise<void> | void;
  onToggleCirculation?: (state: boolean) => Promise<void> | void;
}

export default function ControlTab({
  levelAir,
  valveWater,
  pumpNutrient = false,
  pumpNutrientA,
  pumpNutrientB,
  onToggleValveWater,
  onTogglePumpNutrient,
  onTogglePumpNutrientA,
  onTogglePumpNutrientB,
}: ControlTabProps) {
  const { activeSystem, systemDetail } = useHydroSystem();
  const { isAdmin } = useAuthRole();
  const isDft = activeSystem === "DFT";

  // State internal untuk 2 Pompa Peristaltik
  const [localNutrientA, setLocalNutrientA] = useState(pumpNutrientA ?? pumpNutrient);
  const [localNutrientB, setLocalNutrientB] = useState(pumpNutrientB ?? false);

  const [loadingValve, setLoadingValve] = useState(false);
  const [loadingNutrientA, setLoadingNutrientA] = useState(false);
  const [loadingNutrientB, setLoadingNutrientB] = useState(false);

  // Toggle Solenoid Valve
  const handleToggleValve = async () => {
    if (!isAdmin) return;
    setLoadingValve(true);
    try {
      await onToggleValveWater(!valveWater);
    } finally {
      setLoadingValve(false);
    }
  };

  // Toggle Pompa Peristaltik A
  const handleToggleNutrientA = async () => {
    if (!isAdmin) return;
    setLoadingNutrientA(true);
    const nextState = !localNutrientA;
    setLocalNutrientA(nextState);
    try {
      if (onTogglePumpNutrientA) {
        await onTogglePumpNutrientA(nextState);
      } else if (onTogglePumpNutrient) {
        await onTogglePumpNutrient(nextState);
      } else {
        await fetch("/api/actuator/control", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            actuator: "pump_nutrient_a",
            state: nextState,
            system: activeSystem,
          }),
        });
      }
    } finally {
      setLoadingNutrientA(false);
    }
  };

  // Toggle Pompa Peristaltik B
  const handleToggleNutrientB = async () => {
    if (!isAdmin) return;
    setLoadingNutrientB(true);
    const nextState = !localNutrientB;
    setLocalNutrientB(nextState);
    try {
      if (onTogglePumpNutrientB) {
        await onTogglePumpNutrientB(nextState);
      } else {
        await fetch("/api/actuator/control", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            actuator: "pump_nutrient_b",
            state: nextState,
            system: activeSystem,
          }),
        });
      }
    } finally {
      setLoadingNutrientB(false);
    }
  };

  const estimatedLiters =
    levelAir !== null && levelAir !== undefined ? Math.round((levelAir / 100) * 80) : null;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* ─── Header Tab Kontrol dengan Badge Konteks Sistem ─── */}
      <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 ${
              isDft ? "bg-[#e8f5e9] dark:bg-[#1b2b1a]" : "bg-[#e0f2f1] dark:bg-[#132c25]"
            }`}
          >
            <SlidersHorizontal
              className={`w-5 h-5 ${
                isDft ? "text-[#2e7d32] dark:text-[#4ade80]" : "text-[#059669] dark:text-[#34d399]"
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2
                className="text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100"
                style={{ fontFamily: "'Outfit',sans-serif" }}
              >
                Pusat Kendali Aktuator
              </h2>
              {/* Badge Sistem Terpilih */}
              <span
                className={`px-3 py-0.5 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
                  isDft
                    ? "bg-[#e8f5e9] dark:bg-[#1b2b1a] text-[#2e7d32] dark:text-[#4ade80] border-[#c8e6c9] dark:border-[#2d472c]"
                    : "bg-[#e0f2f1] dark:bg-[#132c25] text-[#059669] dark:text-[#34d399] border-[#a7f3d0] dark:border-[#1d4d3e]"
                }`}
              >
                {isDft ? (
                  <Sprout size={13} className="text-[#2e7d32] dark:text-[#4ade80]" />
                ) : (
                  <Layers size={13} className="text-[#059669] dark:text-[#34d399]" />
                )}
                <span>{isDft ? "Sistem DFT (Pakcoy)" : "Sistem Vertikal (Selada)"}</span>
              </span>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Kendali 2 pompa peristaltik dosing nutrisi dan 1 solenoid valve pengisian air baku
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-[#2e7d32] dark:text-[#4ade80] bg-[#e8f5e9] dark:bg-[#1b2b1a] px-3.5 py-1.5 rounded-full border border-[#c8e6c9] dark:border-[#2d472c] self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-[#2e7d32] dark:bg-[#4ade80] animate-pulse" />
          <span>Relay {systemDetail.nodeId} Siap</span>
        </div>
      </div>

      {/* ─── Grid 3 Sakelar Aktuator Fisik (1 Solenoid Valve + 2 Pompa Peristaltik) ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* SAKELAR 1: Solenoid Valve Air Bersih */}
        <div
          className={`bg-white dark:bg-[#182117] rounded-3xl border shadow-xs p-6 flex flex-col justify-between transition-all ${
            valveWater ? "border-blue-400 dark:border-blue-500" : "border-[#e5ebd9] dark:border-[#263524]"
          }`}
        >
          <div>
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                  valveWater ? "bg-blue-100 dark:bg-blue-950" : "bg-[#f0f4ea] dark:bg-[#1b2b1a]"
                }`}
              >
                <Waves
                  className={`w-6 h-6 ${
                    valveWater ? "animate-pulse text-blue-600 dark:text-blue-400" : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
              </div>

              {/* Status visual TERBUKA / STANDBY */}
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                  valveWater
                    ? "bg-[#e0f2fe] dark:bg-[#102b3e] text-[#0284c7] dark:text-[#38bdf8] border-[#bae6fd] dark:border-[#1d4d6e]"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {valveWater ? "VALVE TERBUKA" : "VALVE STANDBY"}
              </span>
            </div>

            <h3
              className="text-base font-bold text-zinc-900 dark:text-zinc-100"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              {isDft
                ? "Solenoid Valve Air Bersih (DFT Pakcoy)"
                : "Solenoid Valve Air Bersih (Menara Selada)"}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Keran solenoid otomatis untuk mengisi air bersih dari tandon sumber ke tangki nutrisi saat ketinggian cairan di bawah ambang batas aman.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#f0f4ea] dark:border-[#263524] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Sakelar Valve:</span>

              <button
                type="button"
                onClick={handleToggleValve}
                disabled={loadingValve || !isAdmin}
                aria-label="Toggle Solenoid Valve Air Bersih"
                className={`min-w-[56px] min-h-[44px] flex items-center justify-center transition-all focus:outline-none ${
                  isAdmin ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                }`}
              >
                <div
                  className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${
                    valveWater
                      ? "bg-blue-600 justify-end"
                      : "bg-zinc-300 dark:bg-zinc-700 justify-start"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full bg-white shadow-xs flex items-center justify-center ${
                      loadingValve ? "animate-spin" : ""
                    }`}
                  >
                    <Power
                      className={`w-3.5 h-3.5 ${valveWater ? "text-blue-600" : "text-zinc-400"}`}
                    />
                  </div>
                </div>
              </button>
            </div>
            {!isAdmin && (
              <p className="text-[10.5px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 self-end">
                <Lock size={11} />
                <span>Mode pantau saja. Hak akses kontrol dibatasi untuk Admin.</span>
              </p>
            )}
          </div>
        </div>

        {/* SAKELAR 2: Pompa Peristaltik Nutrisi A */}
        <div
          className={`bg-white dark:bg-[#182117] rounded-3xl border shadow-xs p-6 flex flex-col justify-between transition-all ${
            localNutrientA ? "border-cyan-400 dark:border-cyan-500" : "border-[#e5ebd9] dark:border-[#263524]"
          }`}
        >
          <div>
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                  localNutrientA ? "bg-cyan-100 dark:bg-cyan-950" : "bg-[#f0f4ea] dark:bg-[#1b2b1a]"
                }`}
              >
                <Droplets
                  className={`w-6 h-6 ${
                    localNutrientA ? "animate-pulse text-cyan-600 dark:text-cyan-400" : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
              </div>

              {/* Status visual DOSING A */}
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                  localNutrientA
                    ? "bg-[#e0f7fa] dark:bg-[#102d33] text-[#00838f] dark:text-[#22d3ee] border-[#b2ebf2] dark:border-[#154d58]"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {localNutrientA ? "DOSING A AKTIF" : "STANDBY"}
              </span>
            </div>

            <h3
              className="text-base font-bold text-zinc-900 dark:text-zinc-100"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              Pompa Peristaltik Nutrisi A ({isDft ? "Pakcoy" : "Selada"})
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Pompa peristaltik mikro untuk menginjeksikan larutan pekat nutrisi A (Kalsium, Kalium, Nitrat) secara presisi ke tandon sirkulasi.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#f0f4ea] dark:border-[#263524] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Sakelar Pompa A:</span>

              <button
                type="button"
                onClick={handleToggleNutrientA}
                disabled={loadingNutrientA || !isAdmin}
                aria-label="Toggle Pompa Peristaltik Nutrisi A"
                className={`min-w-[56px] min-h-[44px] flex items-center justify-center transition-all focus:outline-none ${
                  isAdmin ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                }`}
              >
                <div
                  className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${
                    localNutrientA
                      ? "bg-cyan-600 justify-end"
                      : "bg-zinc-300 dark:bg-zinc-700 justify-start"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full bg-white shadow-xs flex items-center justify-center ${
                      loadingNutrientA ? "animate-spin" : ""
                    }`}
                  >
                    <Power
                      className={`w-3.5 h-3.5 ${localNutrientA ? "text-cyan-600" : "text-zinc-400"}`}
                    />
                  </div>
                </div>
              </button>
            </div>
            {!isAdmin && (
              <p className="text-[10.5px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 self-end">
                <Lock size={11} />
                <span>Mode pantau saja. Hak akses kontrol dibatasi untuk Admin.</span>
              </p>
            )}
          </div>
        </div>

        {/* SAKELAR 3: Pompa Peristaltik Nutrisi B */}
        <div
          className={`bg-white dark:bg-[#182117] rounded-3xl border shadow-xs p-6 flex flex-col justify-between transition-all ${
            localNutrientB ? "border-amber-400 dark:border-amber-500" : "border-[#e5ebd9] dark:border-[#263524]"
          }`}
        >
          <div>
            <div className="flex items-start justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                  localNutrientB ? "bg-amber-100 dark:bg-amber-950" : "bg-[#f0f4ea] dark:bg-[#1b2b1a]"
                }`}
              >
                <FlaskConical
                  className={`w-6 h-6 ${
                    localNutrientB ? "animate-pulse text-[#d97706] dark:text-[#fbbf24]" : "text-zinc-400 dark:text-zinc-500"
                  }`}
                />
              </div>

              {/* Status visual DOSING B */}
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-colors ${
                  localNutrientB
                    ? "bg-[#fff8e1] dark:bg-[#2d2412] text-[#b45309] dark:text-[#fbbf24] border-[#fde68a] dark:border-[#4d3a14]"
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700"
                }`}
              >
                {localNutrientB ? "DOSING B AKTIF" : "STANDBY"}
              </span>
            </div>

            <h3
              className="text-base font-bold text-zinc-900 dark:text-zinc-100"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              Pompa Peristaltik Nutrisi B ({isDft ? "Pakcoy" : "Selada"})
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
              Pompa peristaltik mikro untuk menginjeksikan larutan pekat nutrisi B (Fosfat, Sulfat, Magnesium, Fe) tanpa menimbulkan endapan.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#f0f4ea] dark:border-[#263524] flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Sakelar Pompa B:</span>

              <button
                type="button"
                onClick={handleToggleNutrientB}
                disabled={loadingNutrientB || !isAdmin}
                aria-label="Toggle Pompa Peristaltik Nutrisi B"
                className={`min-w-[56px] min-h-[44px] flex items-center justify-center transition-all focus:outline-none ${
                  isAdmin ? "cursor-pointer" : "cursor-not-allowed opacity-50"
                }`}
              >
                <div
                  className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 flex items-center ${
                    localNutrientB
                      ? "bg-amber-600 justify-end"
                      : "bg-zinc-300 dark:bg-zinc-700 justify-start"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full bg-white shadow-xs flex items-center justify-center ${
                      loadingNutrientB ? "animate-spin" : ""
                    }`}
                  >
                    <Power
                      className={`w-3.5 h-3.5 ${localNutrientB ? "text-amber-600" : "text-zinc-400"}`}
                    />
                  </div>
                </div>
              </button>
            </div>
            {!isAdmin && (
              <p className="text-[10.5px] text-zinc-500 dark:text-zinc-400 flex items-center gap-1 self-end">
                <Lock size={11} />
                <span>Mode pantau saja. Hak akses kontrol dibatasi untuk Admin.</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ─── Indikator Level Cairan Tangki Nutrisi Saat Ini ─── */}
      <div className="bg-white dark:bg-[#182117] rounded-3xl border border-[#e5ebd9] dark:border-[#263524] shadow-xs p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3
              className="text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              <Waves className="w-5 h-5 text-blue-600" />
              <span>Level Cairan Tandon ({systemDetail.label})</span>
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Ketinggian air baku & nutrisi pada tangki {isDft ? "Sistem DFT" : "Sistem Vertikal"}
            </p>
          </div>

          <div className="flex items-baseline gap-1">
            <span
              className="text-3xl font-black text-[#0891b2] dark:text-[#22d3ee]"
              style={{ fontFamily: "'Outfit',sans-serif" }}
            >
              {levelAir !== null && levelAir !== undefined ? Math.round(levelAir) : "--"}
            </span>
            <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">%</span>
            {estimatedLiters !== null && (
              <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-500 ml-1">
                (± {estimatedLiters} Liter)
              </span>
            )}
          </div>
        </div>

        {/* Bar Kapasitas Tangki */}
        <div className="w-full bg-[#f0f4ea] dark:bg-[#1f2b1e] rounded-full h-3 mb-3 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${levelAir !== null && levelAir !== undefined ? Math.min(Math.max(levelAir, 0), 100) : 0}%`,
              background: isDft
                ? "linear-gradient(90deg, #3b82f6 0%, #0891b2 50%, #2e7d32 100%)"
                : "linear-gradient(90deg, #3b82f6 0%, #059669 100%)",
            }}
          />
        </div>

        <div className="grid grid-cols-3 text-xs text-zinc-500 dark:text-zinc-400 pt-2 border-t border-[#f0f4ea] dark:border-[#263524]">
          <div>
            <span className="text-rose-600 font-bold">0 - 25%:</span> Kritis (Isi Ulang)
          </div>
          <div className="text-center">
            <span className="text-amber-600 font-bold">25 - 50%:</span> Waspada Rendah
          </div>
          <div className="text-right">
            <span className="text-[#2e7d32] dark:text-[#4ade80] font-bold">&gt; 50%:</span> Level Aman Optimal
          </div>
        </div>
      </div>
    </div>
  );
}
