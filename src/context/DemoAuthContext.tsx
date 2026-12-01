"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

export type DemoProfile = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

type AuthSnapshot = { profile: DemoProfile | null; isSignedIn: boolean; avatar: string | null };
type DemoAuthContextValue = AuthSnapshot & {
  ready: boolean;
  register: (profile: DemoProfile) => void;
  signIn: (email: string) => "ok" | "missing" | "mismatch";
  saveProfile: (profile: DemoProfile) => void;
  saveAvatar: (avatar: string | null) => boolean;
  signOut: () => void;
};

const PROFILE_KEY = "luxury-travel-demo-profile";
const SIGNED_IN_KEY = "luxury-travel-demo-signed-in";
const AVATAR_KEY = "luxury-travel-demo-avatar";
const serverSnapshot: AuthSnapshot = { profile: null, isSignedIn: false, avatar: null };
const emptySnapshot: AuthSnapshot = { profile: null, isSignedIn: false, avatar: null };
const listeners = new Set<() => void>();
const DemoAuthContext = createContext<DemoAuthContextValue | null>(null);
let currentSnapshot: AuthSnapshot | null = null;

function readAvatar() {
  try {
    const avatar = localStorage.getItem(AVATAR_KEY);
    if (!avatar || !avatar.startsWith("data:image/") || avatar.length > 500000) return null;
    return avatar;
  } catch {
    return null;
  }
}

function readStorage(): AuthSnapshot {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null");
    const avatar = readAvatar();
    if (!stored || typeof stored !== "object") return { ...emptySnapshot, avatar };
    const data = stored as Record<string, unknown>;
    if (typeof data.firstName !== "string" || typeof data.lastName !== "string" || typeof data.email !== "string") return { ...emptySnapshot, avatar };
    const profile: DemoProfile = {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: typeof data.phone === "string" ? data.phone : "",
    };
    return { profile, isSignedIn: localStorage.getItem(SIGNED_IN_KEY) === "true", avatar };
  } catch {
    return emptySnapshot;
  }
}

function getSnapshot() {
  if (currentSnapshot === null) currentSnapshot = readStorage();
  return currentSnapshot;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== PROFILE_KEY && event.key !== SIGNED_IN_KEY && event.key !== AVATAR_KEY && event.key !== null) return;
  currentSnapshot = readStorage();
  notify();
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function saveProfile(profile: DemoProfile) {
  const next: DemoProfile = {
    firstName: profile.firstName.trim(),
    lastName: profile.lastName.trim(),
    email: profile.email.trim(),
    phone: profile.phone.trim(),
  };
  currentSnapshot = { ...getSnapshot(), profile: next };
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(next)); } catch { /* Keep this tab usable. */ }
  notify();
}

function saveAvatar(avatar: string | null) {
  const previous = getSnapshot();
  const nextAvatar = avatar && avatar.startsWith("data:image/") && avatar.length <= 500000 ? avatar : null;
  if (avatar && !nextAvatar) return false;
  currentSnapshot = { ...previous, avatar: nextAvatar };
  try {
    if (nextAvatar) localStorage.setItem(AVATAR_KEY, nextAvatar);
    else localStorage.removeItem(AVATAR_KEY);
  } catch {
    currentSnapshot = previous;
    notify();
    return false;
  }
  notify();
  return true;
}

function register(profile: DemoProfile) {
  const next: DemoProfile = {
    firstName: profile.firstName.trim(),
    lastName: profile.lastName.trim(),
    email: profile.email.trim(),
    phone: profile.phone.trim(),
  };
  currentSnapshot = { profile: next, isSignedIn: true, avatar: getSnapshot().avatar };
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
    localStorage.setItem(SIGNED_IN_KEY, "true");
  } catch { /* Keep this tab usable. */ }
  notify();
}

function signIn(email: string): "ok" | "missing" | "mismatch" {
  const profile = getSnapshot().profile;
  if (!profile) return "missing";
  if (profile.email.toLowerCase() !== email.trim().toLowerCase()) return "mismatch";
  currentSnapshot = { ...getSnapshot(), profile, isSignedIn: true };
  try { localStorage.setItem(SIGNED_IN_KEY, "true"); } catch { /* Keep this tab usable. */ }
  notify();
  return "ok";
}

function signOut() {
  currentSnapshot = { ...getSnapshot(), isSignedIn: false };
  try { localStorage.removeItem(SIGNED_IN_KEY); } catch { /* Keep this tab usable. */ }
  notify();
}

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => serverSnapshot);
  return (
    <DemoAuthContext.Provider value={{
      ...snapshot,
      ready: snapshot !== serverSnapshot,
      register,
      signIn,
      saveProfile,
      saveAvatar,
      signOut,
    }}>
      {children}
    </DemoAuthContext.Provider>
  );
}

export function useDemoAuth() {
  const context = useContext(DemoAuthContext);
  if (!context) throw new Error("useDemoAuth must be used inside DemoAuthProvider");
  return context;
}
