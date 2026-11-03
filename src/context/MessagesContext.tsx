"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { demoMessages } from "@/data/messages";
import type { TravelMessage } from "@/types/message";

const readKey = "luxury-travel-message-read-ids";
const deletedKey = "luxury-travel-message-deleted-ids";
const validIds = new Set(demoMessages.map((message) => message.id));

type Snapshot = { readIds: string[]; deletedIds: string[]; ready: boolean };
type MessagesContextValue = Snapshot & {
  messages: TravelMessage[];
  unreadCount: number;
  isUnread: (message: TravelMessage) => boolean;
  markRead: (id: string) => void;
  markAllRead: () => void;
  deleteMessage: (id: string) => void;
};

const serverSnapshot: Snapshot = { readIds: [], deletedIds: [], ready: false };
const listeners = new Set<() => void>();
const MessagesContext = createContext<MessagesContextValue | null>(null);
let currentSnapshot: Snapshot | null = null;

function storedIds(key: string) {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (Array.isArray(value)) {
      return [...new Set(value.filter((id): id is string => typeof id === "string" && validIds.has(id)))];
    }
  } catch {
    // Local actions remain available if storage is blocked or damaged.
  }
  return [];
}

function getSnapshot(): Snapshot {
  if (currentSnapshot === null) {
    currentSnapshot = { readIds: storedIds(readKey), deletedIds: storedIds(deletedKey), ready: true };
  }
  return currentSnapshot;
}

function getServerSnapshot() {
  return serverSnapshot;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function syncFromStorage(event: StorageEvent) {
  if (event.key !== readKey && event.key !== deletedKey && event.key !== null) return;
  currentSnapshot = { readIds: storedIds(readKey), deletedIds: storedIds(deletedKey), ready: true };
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

function markRead(id: string) {
  if (!validIds.has(id)) return;
  const current = getSnapshot();
  if (current.readIds.includes(id) || current.deletedIds.includes(id)) return;
  const readIds = [...current.readIds, id];
  currentSnapshot = { ...current, readIds };
  try { localStorage.setItem(readKey, JSON.stringify(readIds)); } catch { /* Keep the current tab usable. */ }
  notify();
}

function markAllRead() {
  const current = getSnapshot();
  const unreadIds = demoMessages
    .filter((message) => !current.deletedIds.includes(message.id) && !current.readIds.includes(message.id))
    .map((message) => message.id);
  if (unreadIds.length === 0) return;
  const readIds = [...current.readIds, ...unreadIds];
  currentSnapshot = { ...current, readIds };
  try { localStorage.setItem(readKey, JSON.stringify(readIds)); } catch { /* Keep the current tab usable. */ }
  notify();
}

function deleteMessage(id: string) {
  if (!validIds.has(id)) return;
  const current = getSnapshot();
  if (current.deletedIds.includes(id)) return;
  const deletedIds = [...current.deletedIds, id];
  currentSnapshot = { ...current, deletedIds };
  try { localStorage.setItem(deletedKey, JSON.stringify(deletedIds)); } catch { /* Keep the current tab usable. */ }
  notify();
}

export function MessagesProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const messages = useMemo(
    () => demoMessages.filter((message) => !snapshot.deletedIds.includes(message.id)),
    [snapshot.deletedIds],
  );
  const isUnread = (message: TravelMessage) =>
    message.initialUnread && !snapshot.readIds.includes(message.id) && !snapshot.deletedIds.includes(message.id);
  const unreadCount = messages.filter(isUnread).length;

  return <MessagesContext.Provider value={{
    ...snapshot, messages, unreadCount, isUnread, markRead, markAllRead, deleteMessage,
  }}>{children}</MessagesContext.Provider>;
}

export function useMessages() {
  const context = useContext(MessagesContext);
  if (!context) throw new Error("useMessages must be used inside MessagesProvider");
  return context;
}
