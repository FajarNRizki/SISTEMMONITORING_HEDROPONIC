"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, Leaf, Mail, Lock, ArrowRight, Wifi } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotMode, setForgotMode] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.email || !form.password) { setError("Email dan password wajib diisi."); return; }
    if (!form.email.includes("@"))    { setError("Format email tidak valid."); return; }
    if (form.password.length < 6)    { setError("Password minimal 6 karakter."); return; }

    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));

    // Mock auth — accept any valid email/password
    const userData = { id: "user-001", name: "Operator HydroSmart", email: form.email };
    localStorage.setItem("hydrosmart_user", JSON.stringify(userData));
    router.replace("/dashboard");
  };

  const handleDemoLogin = async () => {
    setForm({ email: "demo@hydrosmart.id", password: "demo123" });
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));
    const userData = { id: "user-001", name: "Demo Operator", email: "demo@hydrosmart.id" };
    localStorage.setItem("hydrosmart_user", JSON.stringify(userData));
    router.replace("/dashboard");
  };

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-5 relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #f0faf0 0%, #FAFAE6 40%, #e8f5e9 100%)" }}>
      
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(circle, #4CAF2F33, transparent)", transform: "translate(30%, -30%)" }} />
      <div className="absolute bottom-0 left-0 w-80 h-80 rounded-full opacity-20 pointer-events-none"
        style={{ background: "radial-gradient(circle, #2E7D3233, transparent)", transform: "translate(-30%, 30%)" }} />

      <div className="w-full max-w-sm z-10">
        {/* Logo */}
        <motion.div className="text-center mb-8"
          initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3"
            style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)", boxShadow: "0 6px 24px rgba(76,175,47,0.35)" }}>
            <span className="text-3xl">🌱</span>
          </div>
          <h1 className="text-3xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
            Hydro<span style={{ color: "#4CAF2F" }}>Smart</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "#7a9c70" }}>Masuk ke sistem monitoring hidroponik</p>
        </motion.div>

        {/* Card */}
        <motion.div className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          
          {!forgotMode ? (
            <>
              <h2 className="text-xl font-bold mb-5" style={{ color: "#1a2e1c", fontFamily: "'Outfit',sans-serif" }}>
                Masuk Akun
              </h2>

              {error && (
                <motion.div className="mb-4 p-3 rounded-xl text-sm font-medium"
                  style={{ background: "rgba(244,67,54,0.1)", color: "#c62828", border: "1px solid rgba(244,67,54,0.2)" }}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                  ⚠️ {error}
                </motion.div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: "#4a6741" }}>Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#7a9c70" }} />
                    <input type="email" placeholder="nama@email.com"
                      value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))}
                      className="input-field pl-10" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: "#4a6741" }}>Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#7a9c70" }} />
                    <input type={showPass ? "text" : "password"} placeholder="Minimal 6 karakter"
                      value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))}
                      className="input-field pl-10 pr-10" />
                    <button type="button" onClick={() => setShowPass(!showPass)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "#7a9c70" }}>
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button type="button" onClick={() => setForgotMode(true)}
                    className="text-sm font-medium" style={{ color: "#4CAF2F" }}>
                    Lupa password?
                  </button>
                </div>

                <button type="submit" disabled={loading}
                  className="btn-hydro w-full flex items-center justify-center gap-2 mt-2">
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (<><span>Masuk</span><ArrowRight className="w-4 h-4" /></>)}
                </button>
              </form>

              {/* Divider */}
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px" style={{ background: "rgba(76,175,47,0.15)" }} />
                <span className="text-xs" style={{ color: "#7a9c70" }}>atau</span>
                <div className="flex-1 h-px" style={{ background: "rgba(76,175,47,0.15)" }} />
              </div>

              {/* Demo login */}
              <button onClick={handleDemoLogin} disabled={loading}
                className="btn-outline w-full flex items-center justify-center gap-2 text-sm">
                <Wifi className="w-4 h-4" />
                Masuk sebagai Demo
              </button>

              <p className="text-center text-sm mt-4" style={{ color: "#7a9c70" }}>
                Belum punya akun?{" "}
                <Link href="/register" className="font-semibold" style={{ color: "#4CAF2F" }}>Daftar sekarang</Link>
              </p>
            </>
          ) : (
            /* Forgot Password Mode */
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold mb-2" style={{ color: "#1a2e1c", fontFamily: "'Outfit',sans-serif" }}>Reset Password</h2>
              <p className="text-sm mb-5" style={{ color: "#7a9c70" }}>Masukkan email Anda, kami kirimkan link reset.</p>
              <input type="email" placeholder="nama@email.com" className="input-field mb-4" />
              <button className="btn-hydro w-full mb-3">Kirim Link Reset</button>
              <button onClick={() => setForgotMode(false)} className="btn-outline w-full text-sm">← Kembali ke Login</button>
            </motion.div>
          )}
        </motion.div>

        <p className="text-center text-xs mt-6" style={{ color: "#a0b8a0" }}>
          HydroSmart v1.0 · IoT Hydroponic System
        </p>
      </div>
    </div>
  );
}
