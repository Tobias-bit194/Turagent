import type { ReactNode } from "react";
import AuthLayout from "@/features/auth/AuthLayout";
import "@/features/layout/customer.css";
import "@/features/auth/auth.css";

export default function AuthRouteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <AuthLayout />
      {children}
    </>
  );
}
