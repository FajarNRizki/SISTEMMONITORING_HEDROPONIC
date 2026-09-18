"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { MOCK_DEVICES } from "@/lib/mock-data";
import { formatRelativeTime } from "@/lib/utils";
import { Plus, Cpu, Wifi, WifiOff, ChevronRight, X, QrCode } from "lucide-react";
import { AnimatePresence } from "framer-motion";

export default function DevicesPage() {
  const router = useRouter();
  const [showAddModal, setShowAddModal] = useState(false);
  const [pairingCode, setPairingCode] = useState("");
  const [addStep, setAddStep] = useState(1);

  const handlePair = () => {
    if (pairingCode.length === 6) setAddStep(2);
  };

  return (
    <div className="page-container max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
              Daftar Device
            </h2>
            <p className="text-sm" style={{ color: "#7a9c70" }}>{MOCK_DEVICES.length} perangkat terdaftar</p>
          </div>
          <button onClick={() => setShowAddModal(true)} className="btn-hydro flex items-center gap-1.5 px-3 py-2 text-sm">
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </div>
      </motion.div>

      <div className="space-y-3">
        {MOCK_DEVICES.map((device, i) => (
          <motion.div key={device.id} className="glass-card p-4"
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: device.statusOnline === "online" ? "rgba(76,175,47,0.1)" : "rgba(158,158,158,0.1)" }}>
                <Cpu className="w-6 h-6" style={{ color: device.statusOnline === "online" ? "#4CAF2F" : "#9E9E9E" }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-bold text-sm" style={{ color: "#1a2e1c" }}>{device.name}</p>
                  <div className="flex items-center gap-1">
                    <div className={`pulse-dot ${device.statusOnline === "offline" ? "offline" : ""}`} />
                    <span className={`badge ${device.statusOnline === "online" ? "badge-online" : "badge-offline"}`}>
                      {device.statusOnline === "online" ? "Online" : "Offline"}
                    </span>
                  </div>
                </div>
                <p className="text-xs" style={{ color: "#7a9c70" }}>📍 {device.location}</p>
                <p className="text-xs" style={{ color: "#7a9c70" }}>🌐 {device.ipAddress}</p>
                <p className="text-xs" style={{ color: "#7a9c70" }}>🔄 {formatRelativeTime(device.lastSync)}</p>
              </div>
              <button className="mt-1"><ChevronRight className="w-5 h-5" style={{ color: "#4CAF2F" }} /></button>
            </div>

            {/* Device info row */}
            <div className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: "rgba(76,175,47,0.1)" }}>
              <div className="flex-1 text-center">
                <p className="text-xs" style={{ color: "#7a9c70" }}>Firmware</p>
                <p className="text-xs font-bold" style={{ color: "#1a2e1c" }}>{device.firmwareVersion}</p>
              </div>
              <div className="flex-1 text-center border-x" style={{ borderColor: "rgba(76,175,47,0.1)" }}>
                <p className="text-xs" style={{ color: "#7a9c70" }}>Kode Pairing</p>
                <p className="text-xs font-mono font-bold tracking-wider" style={{ color: "#4CAF2F" }}>{device.pairingCode}</p>
              </div>
              <div className="flex-1 text-center">
                <p className="text-xs" style={{ color: "#7a9c70" }}>Status</p>
                <p className="text-xs font-bold" style={{ color: device.statusOnline === "online" ? "#4CAF2F" : "#9E9E9E" }}>
                  {device.statusOnline === "online" ? "Aktif" : "Tidak Aktif"}
                </p>
              </div>
            </div>

            {device.statusOnline === "online" && (
              <button onClick={() => router.push("/dashboard")}
                className="mt-3 w-full text-xs font-semibold py-2 rounded-xl"
                style={{ background: "rgba(76,175,47,0.08)", color: "#4CAF2F" }}>
                Lihat Dashboard →
              </button>
            )}
          </motion.div>
        ))}
      </div>

      {/* Add Device Modal */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { setShowAddModal(false); setAddStep(1); setPairingCode(""); }} />
            
            <motion.div className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-lg"
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 400, damping: 35 }}>
              <div className="glass-card rounded-t-3xl rounded-b-none p-6"
                style={{ borderBottom: "none" }}>
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
                    Tambah Device Baru
                  </h3>
                  <button onClick={() => { setShowAddModal(false); setAddStep(1); }}
                    className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-green-100">
                    <X className="w-4 h-4" style={{ color: "#4a6741" }} />
                  </button>
                </div>

                {addStep === 1 ? (
                  <div>
                    <div className="w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center"
                      style={{ background: "rgba(76,175,47,0.08)", border: "2px dashed rgba(76,175,47,0.3)" }}>
                      <QrCode className="w-8 h-8" style={{ color: "#4CAF2F" }} />
                    </div>
                    <p className="text-sm text-center mb-4" style={{ color: "#7a9c70" }}>
                      Masukkan kode pairing 6 digit yang tertera pada label Raspberry Pi Anda.
                    </p>
                    <div className="flex gap-2 justify-center mb-5">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="w-10 h-12 rounded-xl flex items-center justify-center text-xl font-black border-2"
                          style={{ borderColor: pairingCode[i] ? "#4CAF2F" : "rgba(76,175,47,0.2)", color: "#4CAF2F", background: pairingCode[i] ? "rgba(76,175,47,0.08)" : "white" }}>
                          {pairingCode[i]?.toUpperCase() || ""}
                        </div>
                      ))}
                    </div>
                    <input placeholder="Ketik kode pairing..." value={pairingCode}
                      onChange={e => setPairingCode(e.target.value.toUpperCase().slice(0, 6))}
                      className="input-field text-center font-mono text-lg tracking-widest mb-4" />
                    <button onClick={handlePair} disabled={pairingCode.length !== 6} className="btn-hydro w-full disabled:opacity-50">
                      Hubungkan Device
                    </button>
                  </div>
                ) : (
                  <motion.div className="text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                    <div className="text-5xl mb-3">✅</div>
                    <p className="font-bold text-lg mb-1" style={{ color: "#1a2e1c" }}>Device Terhubung!</p>
                    <p className="text-sm mb-5" style={{ color: "#7a9c70" }}>Raspberry Pi dengan kode <span className="font-mono font-bold text-green-600">{pairingCode}</span> berhasil terhubung.</p>
                    <button onClick={() => { setShowAddModal(false); setAddStep(1); setPairingCode(""); }} className="btn-hydro w-full">
                      Selesai
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
