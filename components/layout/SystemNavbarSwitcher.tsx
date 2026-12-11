"use client";

import { useHydroSystem } from "@/context/HydroSystemContext";
import { Sprout, Layers } from "lucide-react";

export default function SystemNavbarSwitcher() {
  const { activeSystem, setActiveSystem } = useHydroSystem();
  const isDft = activeSystem === "DFT";

  return (
    <div className="flex items-center bg-white dark:bg-[#182117] border border-[#e5ebd9] dark:border-[#263524] rounded-full p-0.5 sm:p-1 gap-0.5 sm:gap-1 shadow-2xs shrink-0">
      <button
        type="button"
        onClick={() => setActiveSystem("DFT")}
        className={`min-h-[26px] sm:min-h-[34px] px-1.5 sm:px-4 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer select-none ${
          isDft
            ? "bg-[#2e7d32] text-white shadow-xs"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-[#f0f4ea] dark:hover:bg-[#232f21]"
        }`}
        title="Sistem DFT — Komoditas Pakcoy"
      >
        <Sprout size={12} className={isDft ? "text-white" : "text-emerald-700 dark:text-emerald-400"} />
        <span className="whitespace-nowrap hidden sm:inline">DFT (Pakcoy)</span>
        <span className="whitespace-nowrap sm:hidden">DFT</span>
      </button>

      <button
        type="button"
        onClick={() => setActiveSystem("VERTICAL")}
        className={`min-h-[26px] sm:min-h-[34px] px-1.5 sm:px-4 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer select-none ${
          !isDft
            ? "bg-[#059669] text-white shadow-xs"
            : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white hover:bg-[#f0f4ea] dark:hover:bg-[#232f21]"
        }`}
        title="Sistem Vertikal — Komoditas Selada"
      >
        <Layers size={12} className={!isDft ? "text-white" : "text-teal-700 dark:text-teal-400"} />
        <span className="whitespace-nowrap hidden sm:inline">Vertikal (Selada)</span>
        <span className="whitespace-nowrap sm:hidden">Vert</span>
      </button>
    </div>
  );
}
