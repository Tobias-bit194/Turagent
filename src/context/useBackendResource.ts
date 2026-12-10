"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useDemoAuth } from "./DemoAuthContext";
import { api } from "@/services/api/backend";

export function useBackendResource<T>(path: string | null) {
  const route = usePathname();
  const account = useDemoAuth().profile?.id;
  const [state, setState] = useState<{ path: string | null; route: string; account?: string; data?: T; error: boolean }>();
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  useEffect(() => {
    if (!path) return;
    let active = true;
    api<T>(path).then((data) => { if (active) setState({ path, route, account, data, error: false }); })
      .catch(() => { if (active) setState({ path, route, account, error: true }); });
    window.addEventListener("focus", reload);
    window.addEventListener("luxury-data-changed", reload);
    return () => {
      active = false;
      window.removeEventListener("focus", reload);
      window.removeEventListener("luxury-data-changed", reload);
    };
  }, [path, route, attempt, reload, account]);
  const current = path && state?.path === path && state.route === route && state.account === account ? state : undefined;
  return { data: current?.data, error: current?.error ?? false, loading: Boolean(path && !current), reload };
}

export function refreshBackendData() {
  window.dispatchEvent(new Event("luxury-data-changed"));
}
