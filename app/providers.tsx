"use client";

import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { HydroSystemProvider } from "@/context/HydroSystemContext";
import { AuthRoleProvider } from "@/context/AuthRoleContext";
import { PlantingScheduleProvider } from "@/context/PlantingScheduleContext";
import { GatewayConfigProvider } from "@/context/GatewayConfigContext";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: { staleTime: 5000, refetchOnWindowFocus: false },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        disableTransitionOnChange
      >
        <GatewayConfigProvider>
          <AuthRoleProvider>
            <HydroSystemProvider>
              <PlantingScheduleProvider>
                {children}
              </PlantingScheduleProvider>
            </HydroSystemProvider>
          </AuthRoleProvider>
        </GatewayConfigProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
