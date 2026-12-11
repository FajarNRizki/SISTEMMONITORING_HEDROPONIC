"use client";

import { useRouter } from "next/navigation";
import MonitoringTab, { HydroSystem } from "@/components/dashboard/tabs/MonitoringTab";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { useTelemetryQuery } from "@/hooks/useTelemetryQuery";

export default function MonitoringPage() {
  const router = useRouter();
  const { activeSystem, setActiveSystem } = useHydroSystem();

  // Centralized TanStack Query cache — 0ms page switch, no duplicate setInterval
  const { data: sensorData, isLoading, refetch } = useTelemetryQuery(activeSystem);

  const handleSelectSystem = (newSystem: HydroSystem) => {
    setActiveSystem(newSystem);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden">
      <MonitoringTab
        sensorData={sensorData || null}
        isLoading={isLoading && !sensorData}
        selectedSystem={activeSystem}
        onSelectSystem={handleSelectSystem}
        onRefresh={() => refetch()}
        onNavigateToHistory={() => router.push("/history")}
      />
    </div>
  );
}
