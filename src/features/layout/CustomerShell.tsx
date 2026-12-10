import type { ReactNode } from "react";
import Header from "@/features/header/Header";
import { HomeFooter } from "@/features/home/EditorialSections";
import { MobileBottomNavigation, MobileFooter, MobileHeader } from "./MobileChrome";
import "./customer.css";

export function CustomerHeader({ section }: { section: string }) {
  return <><Header /><MobileHeader section={section} /></>;
}

export function CustomerFooter({ section }: { section: string }) {
  return <><HomeFooter /><MobileFooter /><MobileBottomNavigation section={section} /></>;
}

export default function CustomerShell({ section, children }: { section: string; children: ReactNode }) {
  return (
    <div className={`customer-page cp-${section}`}>
      <CustomerHeader section={section} />
      {children}
      <CustomerFooter section={section} />
    </div>
  );
}
