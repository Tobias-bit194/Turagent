"use client";

import Link from "next/link";
import { ArrowUpRight, Headphones } from "lucide-react";
import BrandLogo from "@/features/header/BrandLogo";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";

export default function Footer() {
  const lang = useLang();
  const groups = [
    { heading: txt(lang, "Sayohatlar", "Путешествия", "Travel"), links: [["/destinations", txt(lang, "Yo‘nalishlar", "Направления", "Destinations")], ["/special-offers", txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")], ["/trip-builder", txt(lang, "Sayohat tuzish", "Конструктор", "Trip builder")], ["/custom-tour", txt(lang, "Individual tur", "Индивидуальный тур", "Custom tour")]] },
    { heading: txt(lang, "Mening hisobim", "Мой аккаунт", "My account"), links: [["/profile", txt(lang, "Profil", "Профиль", "Profile")], ["/bookings", txt(lang, "Mening bronlarim", "Мои брони", "My bookings")], ["/favorites", txt(lang, "Sevimlilar", "Избранное", "Favorites")], ["/payments", txt(lang, "To‘lovlar", "Платежи", "Payments")]] },
    { heading: txt(lang, "Yordam va aloqa", "Помощь и связь", "Help & contact"), links: [["/help", txt(lang, "Yordam markazi / FAQ", "Центр помощи / FAQ", "Help centre / FAQ")], ["/messages", txt(lang, "Xabarlar", "Сообщения", "Messages")]] },
  ];
  return (
    <footer className="lt-footer">
      <div className="lt-container lt-footer-grid">
        <div className="lt-footer-brand"><BrandLogo/><p>{txt(lang, "Dunyoning eng go‘zal manzillarini biz bilan kashf eting.", "Откройте самые красивые места мира вместе с нами.", "Discover the most beautiful places in the world with us.")}</p><Link className="lt-button lt-secondary" href="/help"><Headphones size={18}/>{txt(lang, "Yordam olish", "Получить помощь", "Get help")}<ArrowUpRight size={16}/></Link></div>
        {groups.map(group => <div className="lt-footer-group" key={group.heading}><h2>{group.heading}</h2>{group.links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>)}
      </div>
      <div className="lt-container lt-footer-bottom"><p>© {new Date().getFullYear()} Luxury Trip. {txt(lang, "Barcha huquqlar himoyalangan.", "Все права защищены.", "All rights reserved.")}</p><Link href="/home" className="lt-button lt-secondary">{txt(lang, "Bosh sahifa", "Главная", "Home")}<ArrowUpRight size={16}/></Link></div>
    </footer>
  );
}
