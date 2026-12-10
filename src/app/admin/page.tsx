import type { Metadata } from "next";
import { connection } from "next/server";
import AdminPageContent from "@/features/admin/AdminPageContent";
import CustomerShell from "@/features/layout/CustomerShell";

export const metadata: Metadata = {
  title: "Admin so‘rovlari",
  description: "Luxury Trip CRM tizimiga o‘tish va shaxsiy so‘rovlarni ko‘rish.",
};

export default async function AdminPage() {
  await connection();
  const origin = process.env.CRM_ORIGIN?.trim() || "http://localhost:3001";
  const crmUrl = new URL("/admin/requests", origin).toString();

  return (
    <CustomerShell section="admin">
      <AdminPageContent crmUrl={crmUrl} />
    </CustomerShell>
  );
}
