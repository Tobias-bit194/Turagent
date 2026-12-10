"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, Bell, CalendarDays, Compass, House, Search, Send, UserRound } from "lucide-react";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { useMessages } from "@/context/MessagesContext";
import { txt } from "@/i18n/text";
import SafeImage from "@/features/catalog/SafeImage";
import BrandLogo from "@/features/header/BrandLogo";

const destinations = [
  { href: "/home", icon: House, label: ["Bosh sahifa", "Главная", "Home"] },
  { href: "/destinations", icon: Compass, label: ["Manzillar", "Куда", "Explore"] },
  { href: "/trip-builder", icon: Send, label: ["Tuzish", "Создать", "Plan"] },
  { href: "/bookings", icon: CalendarDays, label: ["Bronlar", "Брони", "Bookings"] },
  { href: "/profile", icon: UserRound, label: ["Profil", "Профиль", "Profile"] },
] as const;

const accountRoutes = ["/favorites", "/payments", "/messages", "/help"];

export function MobileHeader({ section }: { section: string }) {
  const lang = useLang();
  const { avatar, profile } = useDemoAuth();
  const { unreadCount, ready } = useMessages();
  const home = section === "home";
  const back = section === "booking" || section === "tour-detail" ? "/destinations" : accountRoutes.includes(`/${section}`) ? "/profile" : "/home";
  const initials = `${profile?.firstName.charAt(0) ?? ""}${profile?.lastName.charAt(0) ?? ""}`.toUpperCase();

  return (
    <header className="mobile-header">
      <div className="mobile-header-inner">
        {!home && <Link href={back} className="mobile-icon" aria-label={txt(lang, "Orqaga", "Назад", "Back")}><ArrowLeft size={21} /></Link>}
        <BrandLogo compact homeLabel={txt(lang, "Luxury Trip — Bosh sahifa", "Luxury Trip — Главная", "Luxury Trip — Home")} />
        <div className="mobile-header-actions">
          {!home && section !== "destinations" && <Link href="/destinations#catalog-search" className="mobile-icon" aria-label={txt(lang, "Qidiruv", "Поиск", "Search")}><Search size={20} /></Link>}
          <Link href="/messages?filter=unread" className="mobile-icon" aria-label={ready && unreadCount > 0
            ? txt(lang, `Bildirishnomalar · ${unreadCount} ta o‘qilmagan`, `Уведомления · непрочитанных: ${unreadCount}`, `Notifications · ${unreadCount} unread`)
            : txt(lang, "Bildirishnomalar", "Уведомления", "Notifications")}>
            <Bell size={20} />
            {ready && unreadCount > 0 && <span className="mobile-unread" aria-hidden="true">{unreadCount > 99 ? "99+" : unreadCount}</span>}
          </Link>
          {home && profile && <Link href="/profile" aria-label={txt(lang, "Profil", "Профиль", "Profile")} className="mobile-icon mobile-avatar">{avatar ? <SafeImage src={avatar} alt="" fill sizes="44px" /> : initials || <UserRound size={20} />}</Link>}
        </div>
      </div>
    </header>
  );
}

export function MobileBottomNavigation({ section }: { section: string }) {
  const lang = useLang();
  const path = usePathname();
  if (section === "booking") return null;

  const active = section === "error" ? null : section === "tour-detail" || path === "/special-offers" ? "/destinations"
    : accountRoutes.includes(path) ? "/profile" : path === "/custom-tour" ? "/trip-builder" : path;

  return (
    <nav className="mobile-bottom-nav" aria-label={txt(lang, "Asosiy navigatsiya", "Основная навигация", "Main navigation")}>
      <div className="mobile-bottom-nav-inner">
        {destinations.map(({ href, icon: Icon, label }) => (
          <Link key={href} href={href} className={href === "/trip-builder" ? "mobile-nav-builder" : undefined}
            data-active={href === active} aria-current={href === path ? "page" : undefined}>
            <span className="mobile-nav-icon"><Icon size={21} aria-hidden="true" /></span>
            <span>{txt(lang, label[0], label[1], label[2])}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function MobileFooter() {
  const lang = useLang();
  return (
    <footer className="mobile-footer">
      <div className="mobile-footer-links">
        <Link href="/special-offers">{txt(lang, "Takliflar", "Предложения", "Offers")}</Link>
        <Link href="/custom-tour">{txt(lang, "Individual tur", "Индивидуальный тур", "Custom tour")}</Link>
        <Link href="/help">{txt(lang, "Yordam", "Поддержка", "Support")}</Link>
      </div>
      <span>© Luxury Trip</span>
    </footer>
  );
}
