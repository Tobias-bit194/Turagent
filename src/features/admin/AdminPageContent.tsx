"use client";

import { ArrowUpRight, ClipboardList } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

export default function AdminPageContent({ crmUrl }: { crmUrl: string }) {
  const lang = useLang();

  return (
    <main className="cp-main">
      <section className="cp-hero" aria-labelledby="admin-title" style={{ backgroundImage: "url('/images/home/flight.webp')" }}>
        <div className="help-hero-shade absolute inset-0" />
        <div className="cp-hero-inner flex flex-col justify-center">
          <h1 id="admin-title">{txt(lang, "Admin so‘rovlari", "Управление заявками", "Request management")}</h1>
          <p>{txt(lang, "Luxury Trip xodimlari so‘rovlarni CRM tizimida ko‘rib chiqadi.", "Сотрудники Luxury Trip обрабатывают заявки в CRM.", "Luxury Trip staff manage requests in the CRM.")}</p>
        </div>
      </section>

      <section className="cp-wrap mt-8" aria-labelledby="admin-access-title">
        <div className="cp-panel flex flex-col items-start gap-4 p-6 sm:p-8">
          <ClipboardList size={28} className="text-[var(--accent)]" aria-hidden="true" />
          <h2 id="admin-access-title" className="text-2xl">{txt(lang, "So‘rovlarni ko‘rish", "Просмотр заявок", "View requests")}</h2>
          <p className="text-[var(--muted)]">{txt(lang, "CRM tizimiga xodim hisobidan kiring. Shaxsiy so‘rovlaringizni mijoz hisobingizda ko‘rishingiz mumkin.", "Для входа в CRM используйте учётную запись сотрудника. Свои заявки можно посмотреть в личном кабинете.", "Sign in to the CRM with a staff account. Use your customer account to view your own requests.")}</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/custom-tour#my-requests" className="cp-action gold-button inline-flex items-center font-semibold">
              {txt(lang, "So‘rovlarim", "Мои заявки", "My requests")}
            </Link>
            <Link href={crmUrl} className="cp-action inline-flex items-center gap-2 font-semibold">
              {txt(lang, "Xodimlar uchun CRM", "CRM для сотрудников", "Staff CRM")} <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
