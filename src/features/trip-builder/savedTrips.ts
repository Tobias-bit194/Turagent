import { SavedTrip } from "@/types/trip";

const STORAGE_KEY = "luxury-travel-saved-trips";
const serverTrips: SavedTrip[] = [];
const listeners = new Set<() => void>();
let current: SavedTrip[] | null = null;

function isSavedTrip(value: unknown): value is SavedTrip {
  if (!value || typeof value !== "object") return false;
  const trip = value as SavedTrip;
  return typeof trip.id === "string"
    && typeof trip.destinationSlug === "string"
    && typeof trip.departureId === "string"
    && typeof trip.departDate === "string"
    && typeof trip.returnDate === "string"
    && typeof trip.travelers === "number"
    && Array.isArray(trip.activityIds);
}

function readSaved(): SavedTrip[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(isSavedTrip).slice(0, 8);
  } catch {
    return [];
  }
}

export function getSavedSnapshot() {
  if (current === null) current = readSaved();
  return current;
}

export function getSavedServerSnapshot() {
  return serverTrips;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  current = readSaved();
  notify();
}

export function subscribeSaved(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", syncFromStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", syncFromStorage);
  };
}

export function saveTripLocally(trip: SavedTrip) {
  current = [trip, ...getSavedSnapshot().filter((item) => item.id !== trip.id)].slice(0, 8);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // The list still updates in this tab if storage is unavailable.
  }
  notify();
}
