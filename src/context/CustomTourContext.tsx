"use client";

import { createContext, useContext, useSyncExternalStore } from "react";
import {
  budgetIds,
  serviceIds,
  starIds,
  styleIds,
  type CustomTourDraft,
  type CustomTourRequest,
} from "@/types/customTour";

const STORAGE_KEY = "luxury-travel-custom-requests";
const serverRequests: CustomTourRequest[] = [];
const listeners = new Set<() => void>();
let currentRequests: CustomTourRequest[] | null = null;

type CustomTourValue = {
  requests: CustomTourRequest[];
  ready: boolean;
  submitRequest: (draft: CustomTourDraft) => boolean;
  replyToRequest: (id: string, reply: string) => boolean;
};

const CustomTourContext = createContext<CustomTourValue | null>(null);

function isOneOf<T extends string>(value: unknown, options: readonly T[]): value is T {
  return typeof value === "string" && options.some((option) => option === value);
}

function isRequest(value: unknown): value is CustomTourRequest {
  if (!value || typeof value !== "object") return false;
  const item = value as CustomTourRequest;
  return typeof item.id === "string"
    && typeof item.createdAt === "string"
    && typeof item.destination === "string"
    && typeof item.startDate === "string"
    && typeof item.endDate === "string"
    && Number.isInteger(item.travelers)
    && isOneOf(item.style, styleIds)
    && isOneOf(item.stars, starIds)
    && isOneOf(item.budget, budgetIds)
    && Array.isArray(item.services)
    && item.services.every((service) => isOneOf(service, serviceIds))
    && typeof item.notes === "string"
    && typeof item.contactName === "string"
    && typeof item.contactEmail === "string"
    && typeof item.contactPhone === "string"
    && (item.status === "pending" || item.status === "answered")
    && typeof item.adminReply === "string"
    && (item.repliedAt === null || typeof item.repliedAt === "string");
}

function readRequests(): CustomTourRequest[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter(isRequest);
  } catch {
    return [];
  }
}

function getSnapshot() {
  if (currentRequests === null) currentRequests = readRequests();
  return currentRequests;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  currentRequests = readRequests();
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", syncFromStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", syncFromStorage);
  };
}

function write(next: CustomTourRequest[]) {
  const previous = getSnapshot();
  currentRequests = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    currentRequests = previous;
    notify();
    return false;
  }
  notify();
  return true;
}

function submitRequest(draft: CustomTourDraft) {
  const request: CustomTourRequest = {
    ...draft,
    services: [...draft.services],
    id: `REQ-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    status: "pending",
    adminReply: "",
    repliedAt: null,
  };
  return write([request, ...getSnapshot()]);
}

function replyToRequest(id: string, reply: string) {
  const text = reply.trim();
  if (!text) return false;
  const current = getSnapshot();
  if (!current.some((request) => request.id === id)) return false;
  return write(current.map((request) => request.id === id
    ? { ...request, status: "answered", adminReply: text, repliedAt: new Date().toISOString() }
    : request));
}

export function CustomTourProvider({ children }: { children: React.ReactNode }) {
  const requests = useSyncExternalStore(subscribe, getSnapshot, () => serverRequests);
  return (
    <CustomTourContext.Provider value={{ requests, ready: requests !== serverRequests, submitRequest, replyToRequest }}>
      {children}
    </CustomTourContext.Provider>
  );
}

export function useCustomTours() {
  const context = useContext(CustomTourContext);
  if (!context) throw new Error("useCustomTours must be used inside CustomTourProvider");
  return context;
}
