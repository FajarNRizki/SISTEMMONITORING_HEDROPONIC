"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PLANT_TYPES, MOCK_CONTROL_SETTINGS, generateFuzzyState, generateControlLogs,
} from "@/lib/mock-data";
import { PlantType, FuzzyState, ControlLog } from "@/types";
import { Zap, Play, Square, RotateCcw, ChevronDown, ChevronUp, Activity } from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";

export default function ControlPage() {
  const [selectedPlant, setSelectedPlant] = useState<PlantType>(PLANT_TYPES[0]);
  const [setpoint, setSetpoint] = useState(1100);
  const [currentPpm, setCurrentPpm] = useState(1050);
  const [fuzzyState, setFuzzyState] = useState<FuzzyState | null>(null);
  const [pumpA, setPumpA] = useState(false);
  const [pumpB, setPumpB] = useState(false);
  const [pumpPhUp, setPumpPhUp] = useState(false);
  const [pumpPhDown, setPumpPhDown] = useState(false);
  const [logs] = useState(() => generateControlLogs("dev-001", 15));
  const [showFuzzy, setShowFuzzy] = useState(true);

  // Update fuzzy state when setpoint or current changes
  useEffect(() => {
    const state = generateFuzzyState(currentPpm, setpoint);
    setFuzzyState(state);
  }, [setpoint, currentPpm]);

  // Simulate PPM drifting towards setpoint
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPpm(p => {
        const diff = setpoint - p;
        const drift = diff * 0.05 + (Math.random() - 0.5) * 15;
        return Math.max(400, Math.min(2500, parseFloat((p + drift).toFixed(0))));
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [setpoint]);

  const onPlantChange = (plant: PlantType) => {
    setSelectedPlant(plant);
    setSetpoint(plant.optimalPpm);
  };

  const fuzzyTermLabel = (err: number) => {
    if (err > 100) return { label: "NB", full: "Negatif Besar", color: "#F44336" };
    if (err > 30)  return { label: "NS", full: "Negatif Sedang", color: "#FF9800" };
    if (Math.abs(err) <= 30) return { label: "ZE", full: "Zero", color: "#4CAF2F" };
    if (err > -100) return { label: "PS", full: "Positif Sedang", color: "#2196F3" };
    return { label: "PB", full: "Positif Besar", color: "#9C27B0" };
  };

  const errTerm   = fuzzyState ? fuzzyTermLabel(fuzzyState.errorPpm)      : null;
  const deltaTerm = fuzzyState ? fuzzyTermLabel(fuzzyState.deltaErrorPpm) : null;

  return (
    <div className="page-container max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
          Kontrol Sistem
        </h2>
        <p className="text-sm" style={{ color: "#7a9c70" }}>Fuzzy logic & manual override pompa</p>
      </motion.div>

      {/* Plant Selector */}
      <div className="section-header mb-3">🌱 Pilih Jenis Tanaman</div>
      <div className="grid grid-cols-4 gap-2 mb-5">
        {PLANT_TYPES.map((plant, i) => (
          <motion.button key={plant.id}
            onClick={() => onPlantChange(plant)}
            className="glass-card p-3 flex flex-col items-center gap-1 transition-all"
            style={{
              border: selectedPlant.id === plant.id ? "2px solid #4CAF2F" : "1px solid rgba(76,175,47,0.1)",
              background: selectedPlant.id === plant.id ? "rgba(76,175,47,0.08)" : undefined,
            }}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            whileTap={{ scale: 0.95 }}>
            <span className="text-2xl">{plant.icon}</span>
            <p className="text-xs font-semibold leading-tight text-center" style={{ color: "#1a2e1c" }}>{plant.name}</p>
            <p className="text-xs" style={{ color: "#7a9c70" }}>{plant.optimalPpm} ppm</p>
          </motion.button>
        ))}
      </div>

      {/* Plant Detail */}
      <motion.div className="glass-card p-4 mb-5" layout>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-3xl">{selectedPlant.icon}</span>
          <div>
            <p className="font-bold" style={{ color: "#1a2e1c" }}>{selectedPlant.name}</p>
            <p className="text-xs italic" style={{ color: "#7a9c70" }}>{selectedPlant.nameLatin}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs" style={{ color: "#7a9c70" }}>PPM: {selectedPlant.minPpm}–{selectedPlant.maxPpm}</p>
            <p className="text-xs" style={{ color: "#7a9c70" }}>pH: {selectedPlant.minPh}–{selectedPlant.maxPh}</p>
          </div>
        </div>
        <p className="text-xs" style={{ color: "#7a9c70" }}>{selectedPlant.description}</p>

        {/* Setpoint Slider */}
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-semibold" style={{ color: "#4a6741" }}>Setpoint PPM</p>
            <div className="flex items-center gap-2">
              <input type="number" value={setpoint}
                onChange={e => setSetpoint(Math.max(100, Math.min(3000, +e.target.value)))}
                className="w-20 text-center text-sm font-bold rounded-xl px-2 py-1"
                style={{ background: "rgba(76,175,47,0.08)", color: "#4CAF2F", border: "1px solid rgba(76,175,47,0.2)" }} />
              <span className="text-xs" style={{ color: "#7a9c70" }}>ppm</span>
            </div>
          </div>
          <input type="range"
            min={selectedPlant.minPpm} max={selectedPlant.maxPpm} value={setpoint}
            onChange={e => setSetpoint(+e.target.value)}
            className="w-full h-2 rounded-full appearance-none cursor-pointer"
            style={{ accentColor: "#4CAF2F", background: `linear-gradient(to right, #4CAF2F ${((setpoint - selectedPlant.minPpm) / (selectedPlant.maxPpm - selectedPlant.minPpm)) * 100}%, rgba(76,175,47,0.15) 0%)` }} />
          <div className="flex justify-between text-xs mt-1" style={{ color: "#a0b8a0" }}>
            <span>{selectedPlant.minPpm}</span>
            <span>Optimal: {selectedPlant.optimalPpm}</span>
            <span>{selectedPlant.maxPpm}</span>
          </div>
        </div>

        {/* Current PPM vs Setpoint */}
        <div className="mt-3 p-3 rounded-xl flex items-center justify-between"
          style={{ background: "rgba(76,175,47,0.06)", border: "1px solid rgba(76,175,47,0.12)" }}>
          <div className="text-center">
            <p className="text-xs" style={{ color: "#7a9c70" }}>PPM Sekarang</p>
            <p className="text-xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#2196F3" }}>
              {currentPpm}
            </p>
          </div>
          <div className="text-2xl">
            {Math.abs(currentPpm - setpoint) < 50 ? "✅" :
             currentPpm < setpoint ? "📈" : "📉"}
          </div>
          <div className="text-center">
            <p className="text-xs" style={{ color: "#7a9c70" }}>Setpoint</p>
            <p className="text-xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#4CAF2F" }}>
              {setpoint}
            </p>
          </div>
        </div>
      </motion.div>

      {/* Fuzzy Panel */}
      <motion.div className="glass-card p-4 mb-5" layout>
        <button onClick={() => setShowFuzzy(!showFuzzy)}
          className="flex items-center justify-between w-full">
          <div className="section-header mb-0">
            <Zap className="w-4 h-4" style={{ color: "#FF9800" }} />
            <span>Panel Kontrol Fuzzy</span>
            <span className="badge badge-normal text-xs ml-2">Aktif</span>
          </div>
          {showFuzzy ? <ChevronUp className="w-4 h-4" style={{ color: "#7a9c70" }} /> : <ChevronDown className="w-4 h-4" style={{ color: "#7a9c70" }} />}
        </button>

        <AnimatePresence>
          {showFuzzy && fuzzyState && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              
              {/* Fuzzy Variables */}
              <div className="grid grid-cols-2 gap-3 mt-4 mb-4">
                <div className="p-3 rounded-xl text-center" style={{ background: `${errTerm?.color}15`, border: `1px solid ${errTerm?.color}30` }}>
                  <p className="text-xs mb-1" style={{ color: "#7a9c70" }}>Error PPM</p>
                  <p className="text-xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: errTerm?.color }}>
                    {fuzzyState.errorPpm > 0 ? "+" : ""}{fuzzyState.errorPpm}
                  </p>
                  <div className="mt-1 px-2 py-0.5 rounded-full inline-block text-xs font-bold"
                    style={{ background: `${errTerm?.color}20`, color: errTerm?.color }}>
                    [{errTerm?.label}] {errTerm?.full}
                  </div>
                </div>
                <div className="p-3 rounded-xl text-center" style={{ background: `${deltaTerm?.color}15`, border: `1px solid ${deltaTerm?.color}30` }}>
                  <p className="text-xs mb-1" style={{ color: "#7a9c70" }}>ΔError PPM</p>
                  <p className="text-xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: deltaTerm?.color }}>
                    {fuzzyState.deltaErrorPpm > 0 ? "+" : ""}{fuzzyState.deltaErrorPpm}
                  </p>
                  <div className="mt-1 px-2 py-0.5 rounded-full inline-block text-xs font-bold"
                    style={{ background: `${deltaTerm?.color}20`, color: deltaTerm?.color }}>
                    [{deltaTerm?.label}] {deltaTerm?.full}
                  </div>
                </div>
              </div>

              {/* Active Rules */}
              <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "#a0b8a0" }}>Aturan Fuzzy Aktif</p>
              <div className="space-y-2 mb-4">
                {fuzzyState.activeRules.map((rule, i) => (
                  <div key={i} className="p-2.5 rounded-xl text-xs"
                    style={{
                      background: rule.active ? "rgba(76,175,47,0.08)" : "rgba(0,0,0,0.03)",
                      border: `1px solid ${rule.active ? "rgba(76,175,47,0.2)" : "rgba(0,0,0,0.06)"}`,
                      opacity: rule.active ? 1 : 0.5,
                    }}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold" style={{ color: rule.active ? "#4CAF2F" : "#9e9e9e" }}>
                        {rule.active ? "✅" : "⬜"} Aturan {i + 1}
                      </span>
                      <span style={{ color: "#7a9c70" }}>Bobot: {(rule.weight * 100).toFixed(0)}%</span>
                    </div>
                    <p style={{ color: "#4a6741" }}>{rule.condition}</p>
                    <p className="font-semibold mt-0.5" style={{ color: "#1a2e1c" }}>{rule.consequence}</p>
                  </div>
                ))}
              </div>

              {/* Output */}
              <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: "#a0b8a0" }}>Output Aktuator</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: "Nutrisi A", value: fuzzyState.nutrientAMl, color: "#4CAF2F", icon: "🧪" },
                  { label: "Nutrisi B", value: fuzzyState.nutrientBMl, color: "#2196F3", icon: "🔵" },
                  { label: "pH Up",     value: fuzzyState.phUpMl,      color: "#9C27B0", icon: "⬆️" },
                  { label: "pH Down",   value: fuzzyState.phDownMl,    color: "#FF9800", icon: "⬇️" },
                ].map(({ label, value, color, icon }) => (
                  <div key={label} className="p-3 rounded-xl text-center"
                    style={{ background: value > 0 ? `${color}12` : "rgba(0,0,0,0.03)", border: `1px solid ${value > 0 ? `${color}25` : "rgba(0,0,0,0.06)"}` }}>
                    <p className="text-lg mb-0.5">{icon}</p>
                    <p className="text-lg font-black" style={{ fontFamily: "'Outfit',sans-serif", color: value > 0 ? color : "#9e9e9e" }}>
                      {value.toFixed(1)} mL
                    </p>
                    <p className="text-xs" style={{ color: "#7a9c70" }}>{label}</p>
                    {value > 0 && (
                      <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background: `${color}20` }}>
                        <motion.div className="h-full rounded-full"
                          style={{ background: color, width: `${Math.min(100, value * 3)}%` }}
                          animate={{ width: [`${Math.min(100, value * 3)}%`] }} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Manual Override */}
      <div className="section-header mb-3">
        <Activity className="w-4 h-4" style={{ color: "#4CAF2F" }} />
        Manual Override Pompa
      </div>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          { label: "Pompa Nutrisi A", key: "pumpA",    state: pumpA,    set: setPumpA,    color: "#4CAF2F", icon: "🧪" },
          { label: "Pompa Nutrisi B", key: "pumpB",    state: pumpB,    set: setPumpB,    color: "#2196F3", icon: "🔵" },
          { label: "Pompa pH Up",     key: "pumpPhUp", state: pumpPhUp, set: setPumpPhUp, color: "#9C27B0", icon: "⬆️" },
          { label: "Pompa pH Down",   key: "pDown",    state: pumpPhDown,set: setPumpPhDown,color: "#FF9800",icon: "⬇️" },
        ].map(({ label, state, set, color, icon }) => (
          <motion.button key={label}
            onClick={() => set(!state)}
            className="glass-card p-4 text-center flex flex-col items-center gap-2"
            style={{
              border: state ? `2px solid ${color}` : "1px solid rgba(76,175,47,0.1)",
              background: state ? `${color}12` : undefined,
            }}
            whileTap={{ scale: 0.95 }}>
            <span className="text-2xl">{icon}</span>
            <p className="text-xs font-semibold" style={{ color: "#1a2e1c" }}>{label}</p>
            <div className="flex items-center gap-1.5">
              <div className="pulse-dot" style={{ background: state ? color : "#9e9e9e", animation: state ? undefined : "none" }} />
              <span className="text-xs font-bold" style={{ color: state ? color : "#9e9e9e" }}>
                {state ? "ON" : "OFF"}
              </span>
            </div>
          </motion.button>
        ))}
      </div>

      <button className="btn-outline w-full flex items-center justify-center gap-2 mb-5">
        <RotateCcw className="w-4 h-4" />
        Kalibrasi Sensor
      </button>

      {/* Control Log */}
      <div className="section-header mb-3">📋 Riwayat Aksi Kontrol</div>
      <div className="space-y-2">
        {logs.slice(0, 8).map((log, i) => (
          <motion.div key={log.id} className="glass-card p-3 flex items-center gap-3"
            initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${log.source === "auto" ? "" : ""}`}
              style={{ background: log.source === "auto" ? "#4CAF2F" : "#FF9800" }} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: "#1a2e1c" }}>{log.actionType}</p>
              <p className="text-xs" style={{ color: "#7a9c70" }}>
                {log.nutrientAMl > 0 && `A: ${log.nutrientAMl}mL `}
                {log.nutrientBMl > 0 && `B: ${log.nutrientBMl}mL `}
                {log.phUpMl > 0 && `pH↑: ${log.phUpMl}mL `}
              </p>
            </div>
            <div className="text-right">
              <span className={`badge ${log.source === "auto" ? "badge-normal" : "badge-warning"} text-xs`}>
                {log.source === "auto" ? "Auto" : "Manual"}
              </span>
              <p className="text-xs mt-0.5" style={{ color: "#a0b8a0" }}>{formatRelativeTime(log.timestamp)}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
