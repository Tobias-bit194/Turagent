"use client";

import Link from "next/link";
import { ArrowRight, Plane, Hotel, CarFront, MapPin, Compass, Heart, CalendarDays, CircleHelp } from "lucide-react";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import { homeImages } from "@/data/home-images";
import BrandLogo from "@/features/header/BrandLogo";

export function TripBuilderPromo() {
  const lang = useLang();
  return (
    <section className="editorial-trip-promo" style={{ backgroundImage: `url('${homeImages.maldives}')` }}>
      <div className="editorial-trip-copy">
        <p className="editorial-eyebrow">{txt(lang, "SAYOHAT TUZISH", "КОНСТРУКТОР ПУТЕШЕСТВИЙ", "TRIP BUILDER")}</p>
        <h2>{txt(lang, "O‘z sayohatingizni", "Создайте своё", "Create your own")}<br /><em>{txt(lang, "mustaqil yarating", "путешествие", "journey")}</em></h2>
        <p>{txt(lang, "Aviabilet, mehmonxona, transfer va ekskursiyalarni bir joyda tanlang.", "Выбирайте рейсы, отели, трансферы и экскурсии в одном месте.", "Choose flights, stays, transfers and experiences in one place.")}</p>
        <Link href="/trip-builder" className="editorial-button editorial-button-light">{txt(lang, "Sayohat tuzish", "Собрать путешествие", "Build a trip")}<ArrowRight size={18}/></Link>
      </div>
      <div className="editorial-trip-route" aria-hidden="true"><Plane/><Hotel/><CarFront/><MapPin/></div>
    </section>
  );
}

export function HomeClosingBanner() {
  const lang = useLang();
  const features = [
    { icon: Compass, href: "/trip-builder", title: txt(lang, "Sayohat rejalari", "Планы путешествий", "Trip planning"), description: txt(lang, "O‘z yo‘nalishingizni tanlang", "Соберите свой маршрут", "Create your own itinerary") },
    { icon: Heart, href: "/favorites", title: txt(lang, "Sevimli manzillar", "Избранные места", "Saved destinations"), description: txt(lang, "Yoqtirgan turlaringizni saqlang", "Сохраняйте любимые туры", "Keep your favourite tours") },
    { icon: CalendarDays, href: "/bookings", title: txt(lang, "Mening bronlarim", "Мои бронирования", "My bookings"), description: txt(lang, "Bronlaringizni bir joyda ko‘ring", "Все бронирования в одном месте", "View bookings in one place") },
    { icon: CircleHelp, href: "/help", title: txt(lang, "Yordam markazi", "Центр помощи", "Help centre"), description: txt(lang, "Savollaringizga javob toping", "Найдите ответы на вопросы", "Find answers to your questions") },
  ];
  return (
    <section className="editorial-closing">
      <h2 className="editorial-section-title">{txt(lang, "Luxury Trip bilan sayohat", "Путешествия с Luxury Trip", "Travel with Luxury Trip")}</h2>
      <div className="editorial-feature-grid">{features.map(({ icon: Icon, href, title, description }) => <Link href={href} key={href}><Icon size={30}/><div><h3>{title}</h3><p>{description}</p></div></Link>)}</div>
      <div className="editorial-closing-banner" style={{ backgroundImage: `url('${homeImages.hero}')` }}>
        <h2>{txt(lang, "Yangi manzillar, yangi taassurotlar", "Новые места, новые впечатления", "New destinations, new memories")}</h2>
        <Link className="editorial-button editorial-button-light" href="/destinations">{txt(lang, "Yo‘nalishlarni kashf etish", "Открыть направления", "Explore destinations")}<ArrowRight size={18}/></Link>
      </div>
    </section>
  );
}

export function HomeFooter() {
  const lang = useLang();
  const groups = [
    { heading: txt(lang, "Sayohatlar", "Путешествия", "Travel"), links: [["/destinations", txt(lang, "Yo‘nalishlar", "Направления", "Destinations")], ["/special-offers", txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")], ["/trip-builder", txt(lang, "Sayohat tuzish", "Конструктор", "Trip builder")], ["/custom-tour", txt(lang, "Individual tur", "Индивидуальный тур", "Custom tour")]] },
    { heading: txt(lang, "Mening hisobim", "Мой аккаунт", "My account"), links: [["/profile", txt(lang, "Profil", "Профиль", "Profile")], ["/bookings", txt(lang, "Bronlarim", "Бронирования", "Bookings")], ["/favorites", txt(lang, "Sevimlilar", "Избранное", "Favourites")], ["/payments", txt(lang, "To‘lovlar", "Платежи", "Payments")]] },
    { heading: txt(lang, "Yordam", "Помощь", "Support"), links: [["/help", txt(lang, "Yordam (FAQ)", "Помощь (FAQ)", "Help (FAQ)")], ["/messages", txt(lang, "Xabarlar", "Сообщения", "Messages")]] },
  ];
  return (
    <footer className="editorial-footer">
      <div className="editorial-footer-grid">
        <div><BrandLogo/><p>{txt(lang, "Dunyoning eng go‘zal manzillarini biz bilan kashf eting.", "Откройте самые красивые места мира вместе с нами.", "Discover the most beautiful places in the world with us.")}</p></div>
        {groups.map(group => <div key={group.heading}><h3>{group.heading}</h3>{group.links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</div>)}
      </div>
      <div className="editorial-footer-bottom"><p>© {new Date().getFullYear()} Luxury Trip. {txt(lang, "Barcha huquqlar himoyalangan.", "Все права защищены.", "All rights reserved.")}</p><Link href="/home">{txt(lang, "Bosh sahifa", "Главная", "Home")} ↑</Link></div>
    </footer>
  );
}
