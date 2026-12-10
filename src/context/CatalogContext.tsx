"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { Tour } from "@/types/tour";
import type { Flight } from "@/types/flight";
import { parseTours, parseFlights } from "@/services/api/adapters";
import { parseHotels, parseTransport } from "@/services/api/serviceAdapters";
import type { Hotel, Transport } from "@/types/services";

type Resource<T> = { data: T[]; loading: boolean; error: boolean; retry: () => void };
const ToursContext = createContext<(Resource<Tour> & { backendEnabled: boolean }) | null>(null);
const FlightsContext = createContext<Resource<Flight> | null>(null);
const HotelsContext = createContext<Resource<Hotel> | null>(null);
const TransportContext = createContext<Resource<Transport> | null>(null);

function useResource<T>(url: string, parse: (value: unknown) => T[], enabled = true, resourceVersion = ""): Resource<T> {
  const [state, setState] = useState({ data: [] as T[], loading: true, error: false });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => { setState({ data: [], loading: true, error: false }); setAttempt((n) => n + 1); }, []);
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 16000);
    let active = true;
    fetch(url, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => { if (!response.ok) throw new Error("API_UNAVAILABLE"); return parse(await response.json()); })
      .then((data) => { if (active) setState({ data, loading: false, error: false }); })
      .catch(() => { if (active) setState({ data: [], loading: false, error: true }); })
      .finally(() => clearTimeout(timeout));
    return () => { active = false; clearTimeout(timeout); controller.abort(); };
  }, [url, parse, attempt, enabled, resourceVersion]);
  return { ...state, retry };
}

export function CatalogProvider({ children, backendEnabled }: { children: React.ReactNode; backendEnabled: boolean }) {
  const pathname = usePathname();
  const value = useResource("/api/tours", parseTours, !["/admin", "/login", "/register"].includes(pathname), pathname);
  return <ToursContext.Provider value={{ ...value, backendEnabled }}>{children}</ToursContext.Provider>;
}
export function FlightsProvider({ children }: { children: React.ReactNode }) {
  const value = useResource("/api/flights", parseFlights);
  return <FlightsContext.Provider value={value}>{children}</FlightsContext.Provider>;
}
export function useTours() {
  const value = useContext(ToursContext);
  if (!value) throw new Error("CatalogProvider required");
  return { ...value, tours: value.data, getTour: (slug: string) => value.data.find((tour) => tour.slug === slug) };
}
export function useFlights() {
  const value = useContext(FlightsContext);
  if (!value) throw new Error("FlightsProvider required");
  return value;
}

export function ServicesProvider({ children }: { children: React.ReactNode }) {
  const enabled = !useTours().backendEnabled;
  const hotels = useResource("/api/hotels", parseHotels, enabled);
  const transport = useResource("/api/transport", parseTransport, enabled);
  return <HotelsContext.Provider value={hotels}><TransportContext.Provider value={transport}>{children}</TransportContext.Provider></HotelsContext.Provider>;
}
export function useHotels() {
  const value = useContext(HotelsContext);
  if (!value) throw new Error("ServicesProvider required");
  return value;
}
export function useTransport() {
  const value = useContext(TransportContext);
  if (!value) throw new Error("ServicesProvider required");
  return value;
}
