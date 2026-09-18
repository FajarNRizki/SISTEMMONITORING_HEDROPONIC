"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Eye, EyeOff, User, Mail, Lock, CheckSquare, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", agree: false });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState(1);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 3) e.name = "Nama minimal 3 karakter.";
    if (!form.email.includes("@")) e.email = "Format email tidak valid.";
    if (form.password.length < 8) e.password = "Password minimal 8 karakter.";
    if (form.password !== form.confirm) e.confirm = "Password tidak cocok.";
    if (!form.agree) e.agree = "Anda harus menyetujui syarat & ketentuan.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    const userData = { id: "user-new", name: form.name, email: form.email };
    localStorage.setItem("hydrosmart_user", JSON.stringify(userData));
    router.replace("/dashboard");
  };

  const strengthScore = (): number => {
    let s = 0;
    if (form.password.length >= 8) s++;
    if (/[A-Z]/.test(form.password)) s++;
    if (/[0-9]/.test(form.password)) s++;
    if (/[^A-Za-z0-9]/.test(form.password)) s++;
    return s;
  };

  const strengthLabel = ["", "Lemah", "Sedang", "Kuat", "Sangat Kuat"];
  const strengthColor = ["", "#F44336", "#FF9800", "#4CAF2F", "#2E7D32"];
  const score = strengthScore();

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center p-5 relative overflow-hidden"
      style={{ background: "linear-gradient(160deg, #f0faf0 0%, #FAFAE6 40%, #e8f5e9 100%)" }}>
      
      <div className="absolute top-0 right-0 w-72 h-72 rounded-full opacity-30 pointer-events-none"
        style={{ background: "radial-gradient(circle, #4CAF2F33, transparent)", transform: "translate(30%, -30%)" }} />

      <div className="w-full max-w-sm z-10">
        {/* Logo */}
        <motion.div className="text-center mb-6" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-2"
            style={{ background: "linear-gradient(135deg, #4CAF2F, #2E7D32)", boxShadow: "0 6px 24px rgba(76,175,47,0.35)" }}>
            <span className="text-2xl">🌱</span>
          </div>
          <h1 className="text-2xl font-black" style={{ fontFamily: "'Outfit',sans-serif", color: "#1a2e1c" }}>
            Daftar Akun <span style={{ color: "#4CAF2F" }}>HydroSmart</span>
          </h1>
        </motion.div>

        {/* Progress */}
        <div className="flex gap-2 mb-5">
          {[1, 2].map(s => (
            <div key={s} className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(76,175,47,0.15)" }}>
              <div className="h-full rounded-full transition-all duration-500"
                style={{ background: "#4CAF2F", width: step >= s ? "100%" : "0%" }} />
            </div>
          ))}
        </div>

        <motion.div className="glass-card p-6"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          
          <form onSubmit={handleRegister} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#4a6741" }}>Nama Lengkap</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#7a9c70" }} />
                <input placeholder="Masukkan nama lengkap" value={form.name} onChange={set("name")}
                  className="input-field pl-10" />
              </div>
              {errors.name && <p className="text-xs mt-1" style={{ color: "#F44336" }}>⚠️ {errors.name}</p>}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#4a6741" }}>Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#7a9c70" }} />
                <input type="email" placeholder="nama@email.com" value={form.email} onChange={set("email")}
                  className="input-field pl-10" />
              </div>
              {errors.email && <p className="text-xs mt-1" style={{ color: "#F44336" }}>⚠️ {errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#4a6741" }}>Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#7a9c70" }} />
                <input type={showPass ? "text" : "password"} placeholder="Min. 8 karakter"
                  value={form.password} onChange={set("password")} className="input-field pl-10 pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: "#7a9c70" }}>
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="flex-1 h-1 rounded-full transition-all duration-300"
                        style={{ background: score >= i ? strengthColor[score] : "rgba(76,175,47,0.15)" }} />
                    ))}
                  </div>
                  <p className="text-xs mt-1" style={{ color: strengthColor[score] }}>
                    Kekuatan: {strengthLabel[score]}
                  </p>
                </div>
              )}
              {errors.password && <p className="text-xs mt-1" style={{ color: "#F44336" }}>⚠️ {errors.password}</p>}
            </div>

            {/* Confirm */}
            <div>
              <label className="block text-sm font-medium mb-1.5" style={{ color: "#4a6741" }}>Konfirmasi Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: "#7a9c70" }} />
                <input type="password" placeholder="Ulangi password" value={form.confirm} onChange={set("confirm")}
                  className="input-field pl-10" />
                {form.confirm && (
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-lg">
                    {form.password === form.confirm ? "✅" : "❌"}
                  </span>
                )}
              </div>
              {errors.confirm && <p className="text-xs mt-1" style={{ color: "#F44336" }}>⚠️ {errors.confirm}</p>}
            </div>

            {/* Terms */}
            <label className="flex items-start gap-3 cursor-pointer">
              <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all
                ${form.agree ? "bg-green-500 border-green-500" : "border-gray-300"}`}
                onClick={() => setForm(f => ({...f, agree: !f.agree}))}>
                {form.agree && <span className="text-white text-xs">✓</span>}
              </div>
              <span className="text-sm" style={{ color: "#7a9c70" }}>
                Saya menyetujui{" "}
                <span className="font-semibold" style={{ color: "#4CAF2F" }}>Syarat & Ketentuan</span>{" "}
                serta{" "}
                <span className="font-semibold" style={{ color: "#4CAF2F" }}>Kebijakan Privasi</span> HydroSmart.
              </span>
            </label>
            {errors.agree && <p className="text-xs" style={{ color: "#F44336" }}>⚠️ {errors.agree}</p>}

            <button type="submit" disabled={loading}
              className="btn-hydro w-full flex items-center justify-center gap-2">
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (<><span>Buat Akun</span><ArrowRight className="w-4 h-4" /></>)}
            </button>
          </form>

          <p className="text-center text-sm mt-4" style={{ color: "#7a9c70" }}>
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold" style={{ color: "#4CAF2F" }}>Masuk di sini</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
