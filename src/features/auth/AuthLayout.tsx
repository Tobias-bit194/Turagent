"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type TransitionEvent } from "react";
import { usePathname } from "next/navigation";
import MobileAuthHeader from "./MobileAuthHeader";
import { compactLayoutQuery, useCompactLayout } from "@/features/layout/useCompactLayout";
import LanguageToggle from "@/features/header/LanguageToggle";
import ThemeToggle from "@/features/header/ThemeToggle";
import AuthTravelCarousel from "./AuthTravelCarousel";
import LoginPageContent from "./LoginPageContent";
import RegisterPageContent from "./RegisterPageContent";

type AuthMode = "login" | "register";
type SweepPhase = "idle" | "cover" | "covered" | "reveal";

const instantQuery = `(prefers-reduced-motion: reduce), ${compactLayoutQuery}`;
const coverDelay = 150;
const coverDuration = 410;
const coveredDuration = 60;
const revealDuration = 465;
const sweepTiming = {
  "--auth-cover-delay": coverDelay + "ms",
  "--auth-cover-duration": coverDuration + "ms",
  "--auth-reveal-duration": revealDuration + "ms",
} as CSSProperties;

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(instantQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useInstantSwitch() {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(instantQuery).matches,
    () => false,
  );
}

export default function AuthLayout() {
  const pathname = usePathname();
  const routeMode: AuthMode = pathname === "/register" ? "register" : "login";
  const [mode, setMode] = useState(routeMode);
  const [phase, setPhase] = useState<SweepPhase>("idle");
  const instantSwitch = useInstantSwitch();
  const compact = useCompactLayout();
  const formRef = useRef<HTMLDivElement>(null);
  const focusedMode = useRef(mode);
  const sweeping = phase !== "idle";

  // Both routes share this layout. Switch sides and replace the form under the full cover.
  if (instantSwitch) {
    if (phase !== "idle") setPhase("idle");
    if (mode !== routeMode) setMode(routeMode);
  } else if (phase === "covered" && mode !== routeMode) {
    setMode(routeMode);
  } else if (phase === "idle" && mode !== routeMode) {
    setPhase("cover");
  }

  useEffect(() => {
    if (phase === "idle") return;

    // Transition events handle the visible movement. The timeout also handles hidden tabs.
    const duration = phase === "cover"
      ? coverDelay + coverDuration + 70
      : phase === "reveal" ? revealDuration + 70 : coveredDuration;
    const nextPhase = phase === "cover" ? "covered" : phase === "covered" ? "reveal" : "idle";
    const timer = window.setTimeout(() => {
      setPhase((current) => current === phase ? nextPhase : current);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (sweeping || focusedMode.current === mode) return;
    focusedMode.current = mode;
    formRef.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [mode, sweeping]);

  function finishSweepLeg(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || event.propertyName !== "clip-path") return;
    setPhase((current) => {
      if (current === "cover") return "covered";
      if (current === "reveal") return "idle";
      return current;
    });
  }

  if (pathname === "/reset-password") return null;

  return (
    <main className="customer-auth auth-layout" data-mode={mode} data-phase={phase} style={sweepTiming}>
      {compact !== false && <MobileAuthHeader />}
      {compact !== true && <div className="auth-photo-panel" inert={sweeping}>
        <AuthTravelCarousel paused={sweeping} />
      </div>}
      <div className="auth-sweep-surface" aria-hidden="true" onTransitionEnd={finishSweepLeg} />
      <div className="auth-form-area" inert={sweeping}>
        <div className="auth-toolbar">
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <div className="auth-form-scroll" key={mode}>
          <div className="auth-form-content" ref={formRef}>
            {mode === "login" ? <LoginPageContent /> : <RegisterPageContent />}
          </div>
        </div>
      </div>
    </main>
  );
}
