"use client";

import { createContext, useContext } from "react";
import type { CustomTourDraft, CustomTourRequest } from "@/types/customTour";
import { api } from "@/services/api/backend";
import { useDemoAuth } from "./DemoAuthContext";
import { useBackendResource } from "./useBackendResource";

type Value = {
  requests: CustomTourRequest[];
  ready: boolean;
  error: boolean;
  submitRequest: (draft: CustomTourDraft, key: string) => Promise<boolean>;
};
const Context = createContext<Value | null>(null);

export function CustomTourProvider({ children }: { children: React.ReactNode }) {
  const { profile, ready } = useDemoAuth();
  const resource = useBackendResource<CustomTourRequest[]>(profile ? "custom-tours" : null);
  return <Context.Provider value={{
    requests: resource.data ?? [], ready: ready && !resource.loading, error: resource.error,
    submitRequest: async (draft, key) => {
      if (!profile) return false;
      try { await api("custom-tours", "POST", { ...draft, key }); resource.reload(); return true; }
      catch { return false; }
    },
  }}>{children}</Context.Provider>;
}

export function useCustomTours() {
  const context = useContext(Context);
  if (!context) throw new Error("CustomTourProvider required");
  return context;
}
