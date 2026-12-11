"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { HYDRO_SYSTEMS, SystemDetail } from "@/lib/hydro-system";

export type HydroSystemType = "DFT" | "VERTICAL";
export type PlantNameType = "Pakcoy" | "Selada";

export interface HydroSystemContextType {
  activeSystem: HydroSystemType;
  plantName: PlantNameType;
  setActiveSystem: (system: HydroSystemType) => void;
  systemDetail: SystemDetail;
  nodeKey: "dft" | "vertikal";
}

const HydroSystemContext = createContext<HydroSystemContextType | undefined>(undefined);

const STORAGE_KEY = "hydrosmart_selected_node";

export function HydroSystemProvider({ children }: { children: React.ReactNode }) {
  const [activeSystem, setActiveSystemState] = useState<HydroSystemType>("DFT");

  // Inisialisasi dari localStorage jika ada, dan dengarkan event perubahan lintas modul
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "vertikal") {
        setActiveSystemState("VERTICAL");
      } else if (saved === "dft") {
        setActiveSystemState("DFT");
      }
    }

    const handleNodeChange = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      if (customEvent.detail === "vertikal") {
        setActiveSystemState("VERTICAL");
      } else if (customEvent.detail === "dft") {
        setActiveSystemState("DFT");
      }
    };

    window.addEventListener("hydrosmart_node_changed", handleNodeChange);
    return () => {
      window.removeEventListener("hydrosmart_node_changed", handleNodeChange);
    };
  }, []);

  const setActiveSystem = useCallback((system: HydroSystemType) => {
    setActiveSystemState(system);
    if (typeof window !== "undefined") {
      const node = system === "VERTICAL" ? "vertikal" : "dft";
      localStorage.setItem(STORAGE_KEY, node);
      // Dispatch custom event untuk sinkronisasi seketika di seluruh komponen
      window.dispatchEvent(new CustomEvent("hydrosmart_node_changed", { detail: node }));
    }
  }, []);

  const plantName: PlantNameType = activeSystem === "DFT" ? "Pakcoy" : "Selada";
  const nodeKey: "dft" | "vertikal" = activeSystem === "DFT" ? "dft" : "vertikal";
  const systemDetail = activeSystem === "DFT" ? HYDRO_SYSTEMS.dft : HYDRO_SYSTEMS.vertikal;

  const value = useMemo(
    () => ({
      activeSystem,
      plantName,
      setActiveSystem,
      systemDetail,
      nodeKey,
    }),
    [activeSystem, plantName, setActiveSystem, systemDetail, nodeKey]
  );

  return (
    <HydroSystemContext.Provider value={value}>
      {children}
    </HydroSystemContext.Provider>
  );
}

export function useHydroSystem() {
  const context = useContext(HydroSystemContext);
  if (!context) {
    throw new Error("useHydroSystem must be used within a HydroSystemProvider");
  }
  return context;
}

