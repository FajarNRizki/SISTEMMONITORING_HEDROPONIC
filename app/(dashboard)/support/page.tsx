"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Mail, ChevronDown, ChevronUp, Send, Phone, AlertCircle } from "lucide-react";

const FAQS = [
  { q: "Bagaimana cara menghubungkan Raspberry Pi ke aplikasi?", a: "Buka menu 'Daftar Device', klik 'Tambah Device', lalu masukkan kode pairing 6 digit yang tertera pada label Raspberry Pi Anda. Pastikan perangkat sudah terhubung ke jaringan WiFi yang sama." },
  { q: "pH sensor menunjukkan nilai yang tidak akurat, apa yang harus dilakukan?", a: "Lakukan kalibrasi sensor pH menggunakan larutan buffer standar pH 4.0 dan pH 7.0. Masuk ke menu Kontrol → Kalibrasi Sensor dan ikuti prosedur kalibrasi yang tertera." },
  { q: "Sistem fuzzy tidak otomatis memompa nutrisi, kenapa?", a: "Pastikan mode kontrol fuzzy dalam kondisi 'Aktif' di halaman Kontrol. Periksa juga apakah setpoint PPM sudah dikonfigurasi dengan benar. Jika error PPM < 30 ppm, pompa memang tidak akan aktif." },
  { q: "Bagaimana cara mengekspor data sensor ke Excel?", a: "Buka halaman Riwayat Data, lalu klik tombol 'CSV' di pojok kanan atas. File CSV dapat langsung dibuka di Microsoft Excel atau Google Sheets." },
  { q: "Deteksi YOLOv8 tidak akurat untuk tanaman saya, bagaimana?", a: "Akurasi deteksi bergantung pada pencahayaan dan sudut kamera. Pastikan kamera terpasang tegak lurus menghadap tanaman dengan pencahayaan yang cukup. Model dilatih pada dataset lokal Indonesia." },
  { q: "Bisakah saya menggunakan HydroSmart tanpa Raspberry Pi?", a: "Untuk demo dan pengembangan, aplikasi mendukung mode simulasi dengan data dummy. Namun untuk monitoring sistem nyata, hardware Raspberry Pi 4 dan sensor wajib terpasang." },
];

export default function SupportPage() {
  const [openFaq, setOpenFaq]   = useState<number | null>(null);
  const [form, setForm]         = useState({ name: "", email: "", type: "bug", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="page-container max-w-lg mx-auto">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-5">
        <h2 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
          Bantuan & CS
        </h2>
        <p className="text-sm" style={{ color: "#7a9c70" }}>Kami siap membantu 24/7</p>
      </motion.div>

      {/* Contact Cards */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <a href="https://wa.me/6281234567890?text=Halo%20HydroSmart%20Support" target="_blank"
          className="glass-card p-4 flex flex-col items-center gap-2 hover:scale-105 transition-transform">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(37,211,102,0.12)" }}>
            <Phone className="w-6 h-6" style={{ color: "#25D366" }} />
          </div>
          <p className="font-semibold text-sm" style={{ color: "#1a2e1c" }}>WhatsApp</p>
          <p className="text-xs text-center" style={{ color: "#7a9c70" }}>+62 812-3456-7890</p>
        </a>

        <a href="mailto:support@hydrosmart.id"
          className="glass-card p-4 flex flex-col items-center gap-2 hover:scale-105 transition-transform">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
            style={{ background: "rgba(76,175,47,0.1)" }}>
            <Mail className="w-6 h-6" style={{ color: "#4CAF2F" }} />
          </div>
          <p className="font-semibold text-sm" style={{ color: "#1a2e1c" }}>Email Support</p>
          <p className="text-xs text-center" style={{ color: "#7a9c70" }}>support@hydrosmart.id</p>
        </a>
      </div>

      {/* FAQ */}
      <div className="section-header mb-3">❓ Pertanyaan Umum (FAQ)</div>
      <div className="space-y-2 mb-6">
        {FAQS.map((faq, i) => (
          <motion.div key={i} className="glass-card overflow-hidden"
            initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <button className="w-full p-4 flex items-start gap-3 text-left"
              onClick={() => setOpenFaq(openFaq === i ? null : i)}>
              <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: "rgba(76,175,47,0.1)" }}>
                <span className="text-xs font-bold" style={{ color: "#4CAF2F" }}>{i + 1}</span>
              </div>
              <p className="flex-1 text-sm font-semibold" style={{ color: "#1a2e1c" }}>{faq.q}</p>
              {openFaq === i ? <ChevronUp className="w-4 h-4 flex-shrink-0" style={{ color: "#4CAF2F" }} />
                : <ChevronDown className="w-4 h-4 flex-shrink-0" style={{ color: "#7a9c70" }} />}
            </button>
            <AnimatePresence>
              {openFaq === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <p className="px-4 pb-4 text-sm" style={{ color: "#4a6741" }}>{faq.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Report Form */}
      <div className="section-header mb-3">
        <AlertCircle className="w-4 h-4" style={{ color: "#4CAF2F" }} />
        Laporkan Masalah / Bug
      </div>

      {submitted ? (
        <motion.div className="glass-card p-6 text-center" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
          <div className="text-4xl mb-2">✅</div>
          <p className="font-bold" style={{ color: "#1a2e1c" }}>Laporan Terkirim!</p>
          <p className="text-sm" style={{ color: "#7a9c70" }}>Tim kami akan merespons dalam 1×24 jam.</p>
        </motion.div>
      ) : (
        <motion.form onSubmit={handleSubmit} className="glass-card p-5 space-y-4"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "#4a6741" }}>Nama</label>
              <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
                placeholder="Nama Anda" className="input-field text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1" style={{ color: "#4a6741" }}>Email</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))}
                placeholder="Email Anda" className="input-field text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "#4a6741" }}>Jenis Laporan</label>
            <select value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))} className="input-field text-sm">
              <option value="bug">🐛 Bug / Error</option>
              <option value="sensor">🔌 Masalah Sensor</option>
              <option value="fuzzy">⚙️ Kontrol Fuzzy</option>
              <option value="camera">📷 Kamera AI</option>
              <option value="other">💬 Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1" style={{ color: "#4a6741" }}>Deskripsi Masalah</label>
            <textarea rows={4} value={form.message} onChange={e => setForm(f => ({...f, message: e.target.value}))}
              placeholder="Jelaskan masalah yang Anda alami secara detail..."
              className="input-field text-sm resize-none" />
          </div>

          <button type="submit" className="btn-hydro w-full flex items-center justify-center gap-2">
            <Send className="w-4 h-4" />
            Kirim Laporan
          </button>
        </motion.form>
      )}
    </div>
  );
}
