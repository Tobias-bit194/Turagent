"use client";

import Link from "next/link";
import { Compass } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import CustomerShell from "./CustomerShell";

export default function CustomerError({ retry }: { retry?: () => void }) {
  const lang = useLang();
  return <CustomerShell section="error">
    <main className="customer-error">
      <span><Compass size={28} /></span>
      <h1>{retry ? txt(lang, "Xatolik yuz berdi", "Произошла ошибка", "Something went wrong") : txt(lang, "Sahifa topilmadi", "Страница не найдена", "Page not found")}</h1>
      <Link href="/home" className="gold-button mobile-primary-action">{txt(lang, "Bosh sahifaga", "На главную", "Back home")}</Link>
      {retry && <button type="button" className="mobile-secondary-action" onClick={retry}>{txt(lang, "Qayta urinish", "Повторить", "Try again")}</button>}
    </main>
  </CustomerShell>;
}
