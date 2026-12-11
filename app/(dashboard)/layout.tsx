"use client";

import { useState } from "react";
import BottomNav from "@/components/layout/BottomNav";
import Header from "@/components/layout/Header";
import SideMenu from "@/components/layout/SideMenu";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import { useAuthRole } from "@/context/AuthRoleContext";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sideOpen, setSideOpen] = useState(false);
  const { user } = useAuthRole();

  return (
    <div className="min-h-dvh bg-[#f7f9f2] dark:bg-[#0f140e] flex flex-col md:flex-row text-zinc-900 dark:text-zinc-100">
      {/* Desktop Persistent Sidebar (hidden on mobile, visible md+) */}
      <DesktopSidebar />

      {/* Main Content Area (offset left on desktop by sidebar width) */}
      <div className="flex-1 md:pl-60 lg:pl-64 flex flex-col min-h-dvh w-full">
        <Header onMenuOpen={() => setSideOpen(true)} />
        <SideMenu open={sideOpen} onClose={() => setSideOpen(false)} user={user} />
        
        <main className="flex-1 pb-20 md:pb-8 pt-14 w-full overflow-x-hidden">
          {children}
        </main>

        {/* Mobile Floating Bottom Nav (flex on mobile, hidden md+) */}
        <BottomNav />
      </div>
    </div>
  );
}
