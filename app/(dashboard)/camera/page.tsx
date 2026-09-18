"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { generateAIDetections, PHASE_LABELS, PHASE_COLORS } from "@/lib/mock-data";
import { AIDetection, PlantPhase, BoundingBox } from "@/types";
import { Camera, RefreshCw, Bell, Image as ImageIcon, Clock } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { formatRelativeTime } from "@/lib/utils";

const PHASE_ORDER: PlantPhase[] = ["seedling", "young", "juvenile", "ready"];

// Bounding box colors
const BB_COLORS: Record<PlantPhase, string> = {
  seedling: "#AED6F1",
  young:    "#82E0AA",
  juvenile: "#F9E79F",
  ready:    "#F1948A",
};

// Canvas overlay component
function CameraView({ detection }: { detection: AIDetection }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      canvas.width  = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);

      // Draw bounding boxes
      detection.boundingBoxes.forEach((bb) => {
        const x = (bb.x / 100) * canvas.width;
        const y = (bb.y / 100) * canvas.height;
        const w = (bb.width / 100) * canvas.width;
        const h = (bb.height / 100) * canvas.height;
        const color = BB_COLORS[bb.label];

        // Box
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, w, h);

        // Fill semi-transparent
        ctx.fillStyle = `${color}22`;
        ctx.fillRect(x, y, w, h);

        // Label background
        const label = `${PHASE_LABELS[bb.label]} ${(bb.confidence * 100).toFixed(0)}%`;
        ctx.font = "bold 14px Inter, sans-serif";
        const textWidth = ctx.measureText(label).width;
        ctx.fillStyle = color;
        ctx.fillRect(x, y - 22, textWidth + 12, 22);

        // Label text
        ctx.fillStyle = "#000";
        ctx.fillText(label, x + 6, y - 6);
      });
      setImgLoaded(true);
    };
    img.src = detection.imageUrl;
  }, [detection]);

  useEffect(() => { draw(); }, [draw]);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl"
      style={{ background: "#000", aspectRatio: "16/9" }}>
      <canvas ref={canvasRef} className="w-full h-full object-contain" />
      {!imgLoaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <Camera className="w-8 h-8 text-white/40 animate-pulse" />
          <p className="text-white/40 text-sm">Memuat stream kamera...</p>
        </div>
      )}
      {/* Live badge */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-full"
        style={{ background: "rgba(244,67,54,0.85)", backdropFilter: "blur(8px)" }}>
        <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
        <span className="text-white text-xs font-bold">LIVE AI</span>
      </div>
      {/* Detection count */}
      <div className="absolute top-3 right-3 px-2 py-1 rounded-full text-xs font-bold"
        style={{ background: "rgba(0,0,0,0.6)", color: "white", backdropFilter: "blur(8px)" }}>
        {detection.boundingBoxes.length} terdeteksi
      </div>
    </div>
  );
}

// Donut chart
const CustomLegend = ({ payload }: any) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-2">
    {payload?.map((entry: any) => (
      <div key={entry.value} className="flex items-center gap-1.5">
        <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: entry.color }} />
        <span className="text-xs" style={{ color: "#4a6741" }}>{entry.value}</span>
      </div>
    ))}
  </div>
);

export default function CameraPage() {
  const [detections]   = useState(() => generateAIDetections("dev-001", 12));
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay]   = useState(true);
  const [alerts, setAlerts]       = useState<string[]>([]);
  const detection = detections[activeIdx];

  // Auto-cycle through detections
  useEffect(() => {
    if (!autoPlay) return;
    const interval = setInterval(() => {
      setActiveIdx(i => (i + 1) % detections.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoPlay, detections.length]);

  // Alert when ready detected
  useEffect(() => {
    if (detection?.plantCountReady > 0) {
      setAlerts(a => {
        const msg = `🌿 ${detection.plantCountReady} tanaman siap panen terdeteksi pada ${format(new Date(detection.timestamp), "HH:mm")}`;
        return a.includes(msg) ? a : [msg, ...a].slice(0, 3);
      });
    }
  }, [detection]);

  const donutData = [
    { name: PHASE_LABELS.seedling,  value: detection?.plantCountSeedling,  fill: PHASE_COLORS.seedling  },
    { name: PHASE_LABELS.young,     value: detection?.plantCountYoung,     fill: PHASE_COLORS.young     },
    { name: PHASE_LABELS.juvenile,  value: detection?.plantCountJuvenile,  fill: PHASE_COLORS.juvenile  },
    { name: PHASE_LABELS.ready,     value: detection?.plantCountReady,     fill: PHASE_COLORS.ready     },
  ].filter(d => d.value > 0);

  const total = donutData.reduce((s, d) => s + d.value, 0);

  return (
    <div className="page-container max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
          Camera AI
        </h2>
        <p className="text-sm" style={{ color: "#7a9c70" }}>YOLOv8 — Deteksi fase pertumbuhan tanaman</p>
      </motion.div>

      {/* Harvest Alerts */}
      <AnimatePresence>
        {alerts.map((msg, i) => (
          <motion.div key={i}
            className="mb-3 p-3 rounded-2xl flex items-center gap-2"
            style={{ background: "rgba(241,148,138,0.15)", border: "1px solid rgba(241,148,138,0.35)" }}
            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Bell className="w-4 h-4 flex-shrink-0" style={{ color: "#c62828" }} />
            <p className="text-xs font-semibold" style={{ color: "#c62828" }}>{msg}</p>
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Camera View */}
      <div className="glass-card p-3 mb-4">
        <CameraView detection={detection} />
        
        {/* Controls */}
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-2">
            <button onClick={() => setAutoPlay(!autoPlay)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
              style={{ background: autoPlay ? "rgba(76,175,47,0.1)" : "rgba(0,0,0,0.06)", color: autoPlay ? "#4CAF2F" : "#7a9c70" }}>
              <RefreshCw className={`w-3 h-3 ${autoPlay ? "animate-spin" : ""}`} />
              {autoPlay ? "Auto" : "Paused"}
            </button>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" style={{ color: "#a0b8a0" }} />
            <span className="text-xs" style={{ color: "#a0b8a0" }}>
              {formatRelativeTime(detection?.timestamp)}
            </span>
          </div>
        </div>

        {/* Phase color legend */}
        <div className="grid grid-cols-4 gap-1.5 mt-3">
          {PHASE_ORDER.map(phase => (
            <div key={phase} className="flex items-center gap-1 p-1.5 rounded-lg"
              style={{ background: `${BB_COLORS[phase]}20` }}>
              <div className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: BB_COLORS[phase] }} />
              <span className="text-xs font-medium truncate" style={{ color: "#4a6741" }}>
                {phase === "seedling" ? "Bibit" : phase === "young" ? "Muda" : phase === "juvenile" ? "Remaja" : "Panen"}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Detection Stats — Donut */}
      <div className="glass-card p-4 mb-4">
        <div className="section-header mb-0">📊 Distribusi Fase Tanaman</div>
        <div className="flex items-center">
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie data={donutData} cx="50%" cy="50%" innerRadius={45} outerRadius={70}
                dataKey="value" paddingAngle={3}>
                {donutData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} stroke="none" />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => [`${v} tanaman`, ""]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex-1 pl-2">
            <p className="text-3xl font-black mb-1" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>{total}</p>
            <p className="text-sm" style={{ color: "#7a9c70" }}>Total Tanaman</p>
            <div className="mt-3 space-y-1.5">
              {PHASE_ORDER.map(phase => {
                const count = detection?.[`plantCount${phase.charAt(0).toUpperCase() + phase.slice(1)}` as keyof typeof detection] as number ?? 0;
                return (
                  <div key={phase} className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: PHASE_COLORS[phase] }} />
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-0.5">
                        <span style={{ color: "#4a6741" }}>{PHASE_LABELS[phase]}</span>
                        <span className="font-bold" style={{ color: "#1a2e1c" }}>{count}</span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background: "rgba(0,0,0,0.06)" }}>
                        <div className="h-full rounded-full" style={{ background: PHASE_COLORS[phase], width: total > 0 ? `${(count / total) * 100}%` : "0%" }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Detection Gallery */}
      <div className="section-header mb-3">
        <ImageIcon className="w-4 h-4" style={{ color: "#4CAF2F" }} />
        Galeri Snapshot
      </div>

      <div className="grid grid-cols-2 gap-3">
        {detections.map((det, i) => (
          <motion.button key={det.id}
            onClick={() => { setActiveIdx(i); setAutoPlay(false); }}
            className={`glass-card overflow-hidden relative ${activeIdx === i ? "ring-2 ring-green-400" : ""}`}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            whileTap={{ scale: 0.97 }}>
            <div className="relative" style={{ aspectRatio: "16/9" }}>
              <img src={det.imageUrl} alt="Detection" className="w-full h-full object-cover" />
              <div className="absolute inset-0" style={{ background: "rgba(0,0,0,0.3)" }} />
              {/* Phase badge */}
              <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full text-xs font-bold"
                style={{ background: PHASE_COLORS[det.phaseDetected], color: "#1a2e1c" }}>
                {det.phaseDetected === "seedling" ? "🌱 Bibit" : det.phaseDetected === "young" ? "🌿 Muda" : det.phaseDetected === "juvenile" ? "🌳 Remaja" : "🎉 Panen"}
              </div>
              {/* Confidence */}
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-xs"
                style={{ background: "rgba(0,0,0,0.7)", color: "white" }}>
                {(det.confidence * 100).toFixed(0)}%
              </div>
            </div>
            <div className="p-2">
              <p className="text-xs" style={{ color: "#7a9c70" }}>
                {format(new Date(det.timestamp), "dd MMM, HH:mm", { locale: idLocale })}
              </p>
              <p className="text-xs font-semibold" style={{ color: "#1a2e1c" }}>
                {det.plantCountSeedling + det.plantCountYoung + det.plantCountJuvenile + det.plantCountReady} tanaman
              </p>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
