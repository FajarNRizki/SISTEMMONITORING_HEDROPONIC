"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import ControlTab from "@/components/dashboard/tabs/ControlTab";
import { useHydroSystem } from "@/context/HydroSystemContext";

export default function ControlPage() {
  const { activeSystem } = useHydroSystem();
  const [levelAir, setLevelAir] = useState<number | null>(null);
  const [valveWater, setValveWater] = useState(false);
  const [pumpNutrientA, setPumpNutrientA] = useState(false);
  const [pumpNutrientB, setPumpNutrientB] = useState(false);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const fetchTelemetry = useCallback(async (sys = activeSystem) => {
    try {
      const res = await fetch(`/api/telemetry/latest?system=${sys}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && (data.level_air !== null || data.water_level !== null)) {
          setLevelAir(data.level_air ?? data.water_level);
          if (data.pump_status) {
            setValveWater(data.pump_status === "ON");
          }
          return;
        }
      }
      setLevelAir(null);
    } catch {
      setLevelAir(null);
    }
  }, [activeSystem]);

  useEffect(() => {
    fetchTelemetry(activeSystem);
    if (pollingRef.current) clearInterval(pollingRef.current);
    pollingRef.current = setInterval(() => {
      fetchTelemetry(activeSystem);
    }, 4000);
    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [fetchTelemetry, activeSystem]);

  // Handler Solenoid Valve
  const handleToggleValveWater = async (newState: boolean) => {
    setValveWater(newState);
    try {
      await fetch("/api/actuator/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actuator: "valve_water",
          state: newState,
          system: activeSystem,
        }),
      });
    } catch (err) {
      console.warn("Gagal mengirim perintah relay valve air bersih:", err);
    }
  };

  // Handler Pompa Peristaltik Nutrisi A
  const handleTogglePumpNutrientA = async (newState: boolean) => {
    setPumpNutrientA(newState);
    try {
      await fetch("/api/actuator/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actuator: "pump_nutrient_a",
          state: newState,
          system: activeSystem,
        }),
      });
    } catch (err) {
      console.warn("Gagal mengirim perintah relay pompa peristaltik A:", err);
    }
  };

  // Handler Pompa Peristaltik Nutrisi B
  const handleTogglePumpNutrientB = async (newState: boolean) => {
    setPumpNutrientB(newState);
    try {
      await fetch("/api/actuator/control", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actuator: "pump_nutrient_b",
          state: newState,
          system: activeSystem,
        }),
      });
    } catch (err) {
      console.warn("Gagal mengirim perintah relay pompa peristaltik B:", err);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden">
      <ControlTab
        levelAir={levelAir}
        valveWater={valveWater}
        pumpNutrientA={pumpNutrientA}
        pumpNutrientB={pumpNutrientB}
        onToggleValveWater={handleToggleValveWater}
        onTogglePumpNutrientA={handleTogglePumpNutrientA}
        onTogglePumpNutrientB={handleTogglePumpNutrientB}
      />
    </div>
  );
}
