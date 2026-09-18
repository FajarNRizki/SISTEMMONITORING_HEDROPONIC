"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { generateSensorHistory } from "@/lib/mock-data";
import { SensorReading } from "@/types";
import { Download, FileText, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

const PAGE_SIZE = 15;

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const allData = generateSensorHistory("dev-001", 720, 30); // 30 days, every 30 min
  const filtered = allData.filter(r => {
    if (!search) return true;
    return r.timestamp.includes(search);
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageData   = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const getStatusColor = (ph: number, tds: number) => {
    if (ph < 5.5 || ph > 7.5 || tds < 600 || tds > 2000) return "#F44336";
    if (ph < 6.0 || ph > 7.2 || tds < 800 || tds > 1800) return "#FF9800";
    return "#4CAF2F";
  };

  const exportCSV = () => {
    const headers = "Waktu,pH,TDS (ppm),Suhu (°C),Kelembaban (%),Level Air (%)";
    const rows = allData.map(r =>
      `${format(new Date(r.timestamp), "dd/MM/yyyy HH:mm")},${r.ph},${r.tdsPpm},${r.temperature},${r.humidity},${r.waterLevelPct}`
    ).join("\n");
    const blob = new Blob([headers + "\n" + rows], { type: "text/csv;charset=utf-8;" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a"); a.href = url; a.download = "hydrosmart_data.csv"; a.click();
  };

  return (
    <div className="page-container max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
          Riwayat Data
        </h2>
        <p className="text-sm" style={{ color: "#7a9c70" }}>{allData.length} catatan tersimpan</p>
      </motion.div>

      {/* Search & Export */}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#7a9c70" }} />
          <input placeholder="Cari tanggal..." value={search} onChange={e => setSearch(e.target.value)}
            className="input-field pl-9 text-sm" />
        </div>
        <button onClick={exportCSV}
          className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold flex-shrink-0"
          style={{ background: "rgba(76,175,47,0.1)", color: "#4CAF2F", border: "1px solid rgba(76,175,47,0.2)" }}>
          <Download className="w-4 h-4" />
          CSV
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden mb-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "rgba(76,175,47,0.06)", borderBottom: "1px solid rgba(76,175,47,0.12)" }}>
                {["Waktu", "pH", "TDS", "Suhu", "RH", "Air"].map(h => (
                  <th key={h} className="px-3 py-2.5 text-left text-xs font-bold uppercase tracking-wider"
                    style={{ color: "#4a6741" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageData.map((r, i) => {
                const statusColor = getStatusColor(r.ph, r.tdsPpm);
                return (
                  <motion.tr key={r.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    className="border-b transition-colors hover:bg-green-50"
                    style={{ borderColor: "rgba(76,175,47,0.06)" }}>
                    <td className="px-3 py-2.5 text-xs whitespace-nowrap" style={{ color: "#7a9c70" }}>
                      {format(new Date(r.timestamp), "dd MMM HH:mm", { locale: idLocale })}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-xs" style={{ color: statusColor }}>{r.ph.toFixed(2)}</td>
                    <td className="px-3 py-2.5 font-semibold text-xs" style={{ color: "#2196F3" }}>{r.tdsPpm}</td>
                    <td className="px-3 py-2.5 text-xs" style={{ color: "#1a2e1c" }}>{r.temperature}°</td>
                    <td className="px-3 py-2.5 text-xs" style={{ color: "#1a2e1c" }}>{r.humidity}%</td>
                    <td className="px-3 py-2.5 text-xs" style={{ color: "#1a2e1c" }}>{r.waterLevelPct}%</td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-xs" style={{ color: "#7a9c70" }}>
          Halaman {page} dari {totalPages} ({filtered.length} data)
        </p>
        <div className="flex gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="w-8 h-8 flex items-center justify-center rounded-xl disabled:opacity-40"
            style={{ background: "rgba(76,175,47,0.1)" }}>
            <ChevronLeft className="w-4 h-4" style={{ color: "#4CAF2F" }} />
          </button>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="w-8 h-8 flex items-center justify-center rounded-xl disabled:opacity-40"
            style={{ background: "rgba(76,175,47,0.1)" }}>
            <ChevronRight className="w-4 h-4" style={{ color: "#4CAF2F" }} />
          </button>
        </div>
      </div>
    </div>
  );
}
