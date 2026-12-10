"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { api, ApiError, loadSession } from "@/services/api/backend";

export type DemoProfile = { firstName: string; lastName: string; email: string; phone: string };
export type NotificationSettings = { emailNotifications?: boolean; bookingNotifications?: boolean; offerNotifications?: boolean; travelNotifications?: boolean };
type User = DemoProfile & { id: string; roleKey: string; avatarId: string | null; settings?: NotificationSettings };
type Auth = {
  ready: boolean;
  profile: User | null;
  isSignedIn: boolean;
  avatar: string | null;
  register: (input: Omit<DemoProfile, "phone"> & { password: string }) => Promise<void>;
  signIn: (email: string, password: string, remember: boolean) => Promise<"ok" | "mismatch" | "error">;
  saveProfile: (input: DemoProfile) => Promise<boolean>;
  saveNotificationSettings: (settings: NotificationSettings) => Promise<boolean>;
  saveAvatar: (image: string | null) => Promise<boolean>;
  signOut: () => Promise<void>;
};
const Context = createContext<Auth | null>(null);

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const operation = useRef(0);
  const savingNotificationSettings = useRef(false);
  useEffect(() => {
    let active = true;
    const started = operation.current;
    const current = () => active && started === operation.current;
    const expire = () => { if (active) setProfile(null); };
    window.addEventListener("luxury-session-expired", expire);
    loadSession<User>().then((user) => { if (current()) setProfile(user); })
      .catch(() => { if (current()) setProfile(null); })
      .finally(() => { if (current()) setReady(true); });
    return () => { active = false; window.removeEventListener("luxury-session-expired", expire); };
  }, []);
  return <Context.Provider value={{
    ready, profile, isSignedIn: Boolean(profile), avatar: profile?.avatarId ? "/api/backend/media/" + profile.avatarId : null,
    register: async (input) => {
      const started = ++operation.current;
      try {
        const user = await api<User>("auth/register", "POST", input);
        if (started === operation.current) setProfile(user);
      } finally { if (started === operation.current) setReady(true); }
    },
    signIn: async (email, password, remember) => {
      const started = ++operation.current;
      try {
        const user = await api<User>("auth/login", "POST", { email: email.trim(), password, remember });
        if (started !== operation.current) return "error";
        setProfile(user);
        return "ok";
      } catch (error) { return error instanceof ApiError && error.status === 401 ? "mismatch" : "error"; }
      finally { if (started === operation.current) setReady(true); }
    },
    saveProfile: async ({ firstName, lastName, phone }) => {
      try { setProfile(await api<User>("auth/me", "PATCH", { firstName, lastName, phone })); return true; }
      catch { return false; }
    },
    saveNotificationSettings: async (settings) => {
      if (!profile || savingNotificationSettings.current) return false;
      const started = operation.current;
      savingNotificationSettings.current = true;
      try {
        const saved = await api<User>("auth/me", "PATCH", { settings });
        if (started !== operation.current) return false;
        setProfile((current) => current?.id === saved.id ? { ...current, settings: saved.settings } : current);
        return true;
      } catch { return false; }
      finally { savingNotificationSettings.current = false; }
    },
    saveAvatar: async (image) => {
      try {
        const result = image ? await api<{ avatarId: string }>("media/avatar", "PUT", { image }) : await api("media/avatar", "DELETE");
        const avatarId = result?.avatarId ?? null;
        setProfile((current) => current && { ...current, avatarId });
        return true;
      } catch { return false; }
    },
    signOut: async () => {
      const started = ++operation.current;
      try { await api("auth/logout", "POST"); if (started === operation.current) setProfile(null); }
      catch { window.alert("Hisobdan chiqib bo‘lmadi. Qayta urinib ko‘ring."); }
    },
  }}>{children}</Context.Provider>;
}

export function useDemoAuth() {
  const context = useContext(Context);
  if (!context) throw new Error("Auth provider required");
  return context;
}
