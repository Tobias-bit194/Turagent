"use client";

import { useSyncExternalStore } from "react";

export const compactLayoutQuery = "(max-width: 900px), (max-width: 1023px) and (max-height: 500px) and (pointer: coarse)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(compactLayoutQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function useCompactLayout(): boolean | null {
  return useSyncExternalStore(subscribe, () => window.matchMedia(compactLayoutQuery).matches, () => null);
}
