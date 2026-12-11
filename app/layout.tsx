import type { Metadata, Viewport } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });

export const metadata: Metadata = {
  title: "HydroSmart — IoT Hydroponic Monitoring & Control",
  description: "Sistem monitoring dan kontrol hidroponik DFT berbasis IoT dengan AI vision YOLOv8 dan kontrol fuzzy otomatis. Monitor pH, TDS, suhu, dan pertumbuhan tanaman secara real-time dari mana saja.",
  keywords: ["hidroponik", "DFT", "IoT", "monitoring", "kontroler", "fuzzy logic", "YOLOv8", "Raspberry Pi"],
  authors: [{ name: "Tim HydroSmart" }],
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#2e7d32" },
    { media: "(prefers-color-scheme: dark)", color: "#0f140e" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${inter.variable} ${outfit.variable} font-sans bg-[#f7f9f2] dark:bg-[#0f140e] text-zinc-900 dark:text-zinc-100 antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
