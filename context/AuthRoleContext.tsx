"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";

export type UserRole = "admin" | "user";

export interface UserProfile {
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthRoleContextType {
  user: UserProfile;
  userRole: UserRole;
  isAdmin: boolean;
  setUserRole: (role: UserRole) => void;
  toggleRole: () => void;
  updateUser: (data: Partial<UserProfile>) => void;
}

const STORAGE_KEY = "hydrosmart_user";

const DEFAULT_USER: UserProfile = {
  name: "Admin HydroSmart",
  email: "admin@hydrosmart.id",
  role: "admin",
};

const AuthRoleContext = createContext<AuthRoleContextType | undefined>(undefined);

export function AuthRoleProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);

  // Inisialisasi dari localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setUser({
            name: parsed.name || DEFAULT_USER.name,
            email: parsed.email || DEFAULT_USER.email,
            role: parsed.role === "user" ? "user" : "admin",
          });
        } catch {
          // ignore error
        }
      }
    }
  }, []);

  const setUserRole = useCallback((role: UserRole) => {
    setUser((prev) => {
      const updated = { ...prev, role };
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: updated }));
      }
      return updated;
    });
  }, []);

  const toggleRole = useCallback(() => {
    setUser((prev) => {
      const nextRole: UserRole = prev.role === "admin" ? "user" : "admin";
      const nextName = nextRole === "admin" ? "Admin HydroSmart" : "Operator HydroSmart";
      const nextEmail = nextRole === "admin" ? "admin@hydrosmart.id" : "operator@hydrosmart.id";
      const updated: UserProfile = {
        ...prev,
        role: nextRole,
        name: prev.name.includes("HydroSmart") ? nextName : prev.name,
        email: prev.email.includes("@hydrosmart.id") ? nextEmail : prev.email,
      };
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: updated }));
      }
      return updated;
    });
  }, []);

  const updateUser = useCallback((data: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...data };
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent("hydrosmart_user_changed", { detail: updated }));
      }
      return updated;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      userRole: user.role,
      isAdmin: user.role === "admin",
      setUserRole,
      toggleRole,
      updateUser,
    }),
    [user, setUserRole, toggleRole, updateUser]
  );

  return <AuthRoleContext.Provider value={value}>{children}</AuthRoleContext.Provider>;
}

export function useAuthRole() {
  const context = useContext(AuthRoleContext);
  if (!context) {
    throw new Error("useAuthRole must be used within an AuthRoleProvider");
  }
  return context;
}

