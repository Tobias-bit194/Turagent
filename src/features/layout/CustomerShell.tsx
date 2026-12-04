import type { ReactNode } from "react";
import Header from "@/features/header/Header";
import { HomeFooter } from "@/features/home/EditorialSections";
import "./customer.css";

export default function CustomerShell({ section, children }: { section: string; children: ReactNode }) {
  return (
    <div className={`customer-page cp-${section}`}>
      <Header />
      {children}
      <HomeFooter />
    </div>
  );
}
