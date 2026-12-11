"use client";

import { useState } from "react";
import HistoryTab, { HydroSystem } from "@/components/dashboard/tabs/HistoryTab";
import { useHydroSystem } from "@/context/HydroSystemContext";
import { useTelemetryHistoryQuery } from "@/hooks/useTelemetryQuery";

export default function HistoryPage() {
  const { activeSystem, setActiveSystem } = useHydroSystem();
  const [selectedRange, setSelectedRange] = useState<"1h" | "24h">("24h");
  const hours = selectedRange === "1h" ? 1 : 24;

  const { data: historyData = [], isLoading } = useTelemetryHistoryQuery(activeSystem, hours);

  const handleSelectSystem = (newSystem: HydroSystem) => {
    setActiveSystem(newSystem);
  };

  const handleRangeChange = (range: "1h" | "24h") => {
    setSelectedRange(range);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 overflow-x-hidden">
      <HistoryTab
        historyData={historyData}
        isLoading={isLoading && historyData.length === 0}
        selectedRange={selectedRange}
        onRangeChange={handleRangeChange}
        selectedSystem={activeSystem}
        onSelectSystem={handleSelectSystem}
      />
    </div>
  );
}
