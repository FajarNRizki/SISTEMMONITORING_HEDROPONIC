"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import BottomNav from "@/components/layout/BottomNav";
import Header from "@/components/layout/Header";
import SideMenu from "@/components/layout/SideMenu";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sideOpen, setSideOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("hydrosmart_user");
    if (!stored) { router.replace("/login"); return; }
    setUser(JSON.parse(stored));
  }, [router]);

  if (!user) return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ background: "#FAFAE6" }}>
      <div className="w-8 h-8 border-3 border-green-300 border-t-green-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-dvh" style={{ background: "var(--bg-primary)" }}>
      <Header onMenuOpen={() => setSideOpen(true)} />
      <SideMenu open={sideOpen} onClose={() => setSideOpen(false)} user={user} />
      <main className="pb-20 pt-16">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
