"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import type { HydroSystemApiKey } from "@/lib/hydro-system";
import {
  CropType,
  CROP_PRESETS,
  CropScheduleItem,
  DEFAULT_CROP_SCHEDULES,
  DEFAULT_SELECTED_CROP_BY_SYSTEM,
  PlantingMetrics,
  calculatePlantingMetrics,
} from "@/lib/planting-schedule";
import { useHydroSystem } from "./HydroSystemContext";

const STORAGE_KEY = "hydrosmart_crop_schedules_v2";

interface StoredPlantingState {
  cropSchedules: Record<CropType, CropScheduleItem>;
  selectedCropBySystem: Record<HydroSystemApiKey, CropType>;
}

const DEFAULT_STATE: StoredPlantingState = {
  cropSchedules: DEFAULT_CROP_SCHEDULES,
  selectedCropBySystem: DEFAULT_SELECTED_CROP_BY_SYSTEM,
};

interface PlantingScheduleContextType {
  cropSchedules: Record<CropType, CropScheduleItem>;
  cropMetrics: Record<CropType, PlantingMetrics>;
  selectedCropBySystem: Record<HydroSystemApiKey, CropType>;
  activeCrop: CropType;
  activeSchedule: CropScheduleItem;
  activeMetrics: PlantingMetrics;
  setActiveCrop: (cropType: CropType) => void;
  setActiveSowDate: (sowDate: string) => void;
  updateCropSchedule: (cropType: CropType, patch: Partial<Omit<CropScheduleItem, "cropType">>) => void;
  updateSchedule: (
    system: HydroSystemApiKey,
    patch: Partial<{ cropType: CropType; sowDate: string; customTotalHss: number }>
  ) => void;
  resetCropToDefault: (cropType: CropType) => void;
  resetScheduleToDefault: (system: HydroSystemApiKey) => void;
}

const PlantingScheduleContext = createContext<PlantingScheduleContextType | undefined>(undefined);

function persistState(state: StoredPlantingState) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }
}

export function PlantingScheduleProvider({ children }: { children: React.ReactNode }) {
  const { activeSystem } = useHydroSystem();
  const [state, setState] = useState<StoredPlantingState>(DEFAULT_STATE);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.cropSchedules?.pakcoy && parsed?.cropSchedules?.caisim && parsed?.cropSchedules?.selada) {
            setState({
              cropSchedules: {
                pakcoy: { ...DEFAULT_CROP_SCHEDULES.pakcoy, ...parsed.cropSchedules.pakcoy },
                caisim: { ...DEFAULT_CROP_SCHEDULES.caisim, ...parsed.cropSchedules.caisim },
                selada: { ...DEFAULT_CROP_SCHEDULES.selada, ...parsed.cropSchedules.selada },
              },
              selectedCropBySystem: {
                ...DEFAULT_SELECTED_CROP_BY_SYSTEM,
                ...(parsed.selectedCropBySystem || {}),
              },
            });
          }
        }
      } catch {
        // Keep defaults on parse error
      }
    }
  }, []);

  const updateCropSchedule = useCallback(
    (cropType: CropType, patch: Partial<Omit<CropScheduleItem, "cropType">>) => {
      setState((prev) => {
        const next: StoredPlantingState = {
          ...prev,
          cropSchedules: {
            ...prev.cropSchedules,
            [cropType]: {
              ...prev.cropSchedules[cropType],
              ...patch,
              cropType,
            },
          },
        };
        persistState(next);
        return next;
      });
    },
    []
  );

  const setActiveCrop = useCallback(
    (cropType: CropType) => {
      setState((prev) => {
        const next: StoredPlantingState = {
          ...prev,
          selectedCropBySystem: {
            ...prev.selectedCropBySystem,
            [activeSystem]: cropType,
          },
        };
        persistState(next);
        return next;
      });
    },
    [activeSystem]
  );

  const setActiveSowDate = useCallback(
    (sowDate: string) => {
      setState((prev) => {
        const targetCrop = prev.selectedCropBySystem[activeSystem] || DEFAULT_SELECTED_CROP_BY_SYSTEM[activeSystem];
        const next: StoredPlantingState = {
          ...prev,
          cropSchedules: {
            ...prev.cropSchedules,
            [targetCrop]: {
              ...prev.cropSchedules[targetCrop],
              sowDate,
            },
          },
        };
        persistState(next);
        return next;
      });
    },
    [activeSystem]
  );

  const updateSchedule = useCallback(
    (
      system: HydroSystemApiKey,
      patch: Partial<{ cropType: CropType; sowDate: string; customTotalHss: number }>
    ) => {
      setState((prev) => {
        const currentCrop = prev.selectedCropBySystem[system] || DEFAULT_SELECTED_CROP_BY_SYSTEM[system];
        const targetCrop = patch.cropType ?? currentCrop;
        const currentCropItem = prev.cropSchedules[targetCrop] || DEFAULT_CROP_SCHEDULES[targetCrop];

        const next: StoredPlantingState = {
          selectedCropBySystem: {
            ...prev.selectedCropBySystem,
            [system]: targetCrop,
          },
          cropSchedules: {
            ...prev.cropSchedules,
            [targetCrop]: {
              ...currentCropItem,
              sowDate: patch.sowDate ?? currentCropItem.sowDate,
              customTotalHss: patch.customTotalHss ?? currentCropItem.customTotalHss,
              cropType: targetCrop,
            },
          },
        };
        persistState(next);
        return next;
      });
    },
    []
  );

  const resetCropToDefault = useCallback((cropType: CropType) => {
    setState((prev) => {
      const next: StoredPlantingState = {
        ...prev,
        cropSchedules: {
          ...prev.cropSchedules,
          [cropType]: {
            ...DEFAULT_CROP_SCHEDULES[cropType],
            customTotalHss: CROP_PRESETS[cropType].targetTotalHss,
          },
        },
      };
      persistState(next);
      return next;
    });
  }, []);

  const resetScheduleToDefault = useCallback((system: HydroSystemApiKey) => {
    setState((prev) => {
      const defaultCrop = DEFAULT_SELECTED_CROP_BY_SYSTEM[system];
      const next: StoredPlantingState = {
        selectedCropBySystem: {
          ...prev.selectedCropBySystem,
          [system]: defaultCrop,
        },
        cropSchedules: {
          ...prev.cropSchedules,
          [defaultCrop]: DEFAULT_CROP_SCHEDULES[defaultCrop],
        },
      };
      persistState(next);
      return next;
    });
  }, []);

  const cropMetrics = useMemo<Record<CropType, PlantingMetrics>>(
    () => ({
      pakcoy: calculatePlantingMetrics(state.cropSchedules.pakcoy),
      caisim: calculatePlantingMetrics(state.cropSchedules.caisim),
      selada: calculatePlantingMetrics(state.cropSchedules.selada),
    }),
    [state.cropSchedules]
  );

  const activeCrop = state.selectedCropBySystem[activeSystem] || DEFAULT_SELECTED_CROP_BY_SYSTEM[activeSystem];
  const activeSchedule = state.cropSchedules[activeCrop];
  const activeMetrics = cropMetrics[activeCrop];

  const value = useMemo(
    () => ({
      cropSchedules: state.cropSchedules,
      cropMetrics,
      selectedCropBySystem: state.selectedCropBySystem,
      activeCrop,
      activeSchedule,
      activeMetrics,
      setActiveCrop,
      setActiveSowDate,
      updateCropSchedule,
      updateSchedule,
      resetCropToDefault,
      resetScheduleToDefault,
    }),
    [
      state,
      cropMetrics,
      activeCrop,
      activeSchedule,
      activeMetrics,
      setActiveCrop,
      setActiveSowDate,
      updateCropSchedule,
      updateSchedule,
      resetCropToDefault,
      resetScheduleToDefault,
    ]
  );

  return (
    <PlantingScheduleContext.Provider value={value}>
      {children}
    </PlantingScheduleContext.Provider>
  );
}

export function usePlantingSchedule() {
  const ctx = useContext(PlantingScheduleContext);
  if (!ctx) {
    throw new Error("usePlantingSchedule must be used within a PlantingScheduleProvider");
  }
  return ctx;
}
