"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMessages } from "@/context/MessagesContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { txt } from "@/i18n/text";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import BrandLogo from "./BrandLogo";
import NotificationsDropdown from "./NotificationsDropdown";

import {
  Compass,
  ClipboardList,
  Plane,
  House,
  Tag,
  CalendarDays,
  CircleHelp,
  Search,
  Bell,
  ChevronDown,
  Heart,
  Wallet,
  Mail,
  Settings,
  LogIn,
  LogOut,
  Menu,
  X,
} from "lucide-react";

const profileItemClass = "flex w-full items-center gap-3 rounded-md px-3 py-3 text-left transition-colors hover:bg-[var(--hover)] motion-reduce:transition-none";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount, ready } = useMessages();
  const { profile, isSignedIn, signOut, avatar } = useDemoAuth();
  const lang = useLang();
  const notificationsRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const onDestinations = pathname === "/destinations";
  const onOffers = pathname === "/special-offers";
  const onCustom = pathname === "/trip-builder";
  const onBookings = pathname === "/bookings";
  const onHelp = pathname === "/help";
  const onHome = pathname === "/" || pathname === "/home";
  const displayName = isSignedIn && profile ? `${profile.firstName} ${profile.lastName}` : "Demo User";
  const displayEmail = isSignedIn && profile ? profile.email : txt(lang, "Namoyish profili", "Демонстрационный профиль", "Demo profile");
  const initials = isSignedIn && profile ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase() : "DU";
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen && !searchOpen && !profileOpen) return;
    function closePanels(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        setSearchOpen(false);
        setProfileOpen(false);
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      setSearchOpen(false);
      setProfileOpen(false);
      if (menuOpen) menuButtonRef.current?.focus();
    }
    document.addEventListener("pointerdown", closePanels);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", closePanels);
      document.removeEventListener("keydown", onEscape);
    };
  }, [menuOpen, searchOpen, profileOpen]);

  useEffect(() => {
    if (!notificationsOpen) return;
    function onPointerDown(event: PointerEvent) {
      if (!notificationsRef.current?.contains(event.target as Node)) setNotificationsOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setNotificationsOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [notificationsOpen]);

  return (
    <header ref={headerRef} className="site-header relative z-30 h-[72px] border-b border-[var(--line-gold)] bg-[var(--surface)]">
      <div className="header-inner mx-auto flex h-full w-[calc(100%-48px)] items-center justify-between gap-4">
        <BrandLogo />

        <button ref={menuButtonRef} type="button" aria-controls="main-navigation" aria-expanded={menuOpen} aria-label={txt(lang, menuOpen ? "Menyuni yopish" : "Menyuni ochish", menuOpen ? "Закрыть меню" : "Открыть меню", menuOpen ? "Close menu" : "Open menu")} onClick={() => { setMenuOpen(!menuOpen); setSearchOpen(false); setNotificationsOpen(false); setProfileOpen(false); }} className="header-menu-toggle">
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav id="main-navigation" data-open={menuOpen} onClick={(event) => { if ((event.target as HTMLElement).closest("a")) setMenuOpen(false); }} aria-label={txt(lang, "Asosiy navigatsiya", "Основная навигация", "Main navigation")} className="header-navigation flex h-full items-center gap-3 whitespace-nowrap text-[15px] font-bold text-[var(--muted)]">
          <Link
            href="/home" aria-current={onHome ? "page" : undefined}
            className={`flex h-full items-center gap-2 ${onHome ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}
          >
            <House size={17} />
            {txt(lang, "Bosh sahifa", "Главная", "Home")}
          </Link>

          <Link href="/destinations" aria-current={onDestinations ? "page" : undefined} className={`flex h-full items-center gap-2 ${onDestinations ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <Plane size={17} />
            {txt(lang, "Yo‘nalishlar", "Направления", "Destinations")}
          </Link>

          <Link href="/special-offers" aria-current={onOffers ? "page" : undefined} className={`flex h-full items-center gap-2 ${onOffers ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <Tag size={17} />
            {txt(lang, "Maxsus takliflar", "Спецпредложения", "Special offers")}
          </Link>

          <Link href="/trip-builder" aria-current={onCustom ? "page" : undefined} className={`flex h-full items-center gap-2 ${onCustom ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <Compass size={17} />
            {txt(lang, "Sayohat tuzish", "Конструктор", "Trip builder")}
          </Link>

          <Link href="/bookings" aria-current={onBookings ? "page" : undefined} className={`flex h-full items-center gap-2 ${onBookings ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <CalendarDays size={17} />
            {txt(lang, "Mening bronlarim", "Мои брони", "My bookings")}
          </Link>

          <Link href="/help" aria-current={onHelp ? "page" : undefined} className={`flex h-full items-center gap-2 ${onHelp ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <CircleHelp size={17} />
            {txt(lang, "Yordam", "Помощь", "Help")}
          </Link>
        </nav>

        <div onClick={() => setMenuOpen(false)} className="header-actions flex shrink-0 items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
          <div className="relative">
            <button
              type="button"
              aria-label={txt(lang, "Qidiruvni ochish", "Открыть поиск", "Open search")}
              aria-expanded={searchOpen}
              onClick={() => { setSearchOpen(!searchOpen); setNotificationsOpen(false); setProfileOpen(false); setMenuOpen(false); }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-gold)] hover:bg-[var(--hover)]"
            >
              <Search size={19} />
            </button>

            {searchOpen && (
              <form
                action={onDestinations || onOffers ? "/destinations" : "/home"}
                className="header-search-popover absolute right-0 top-12 flex w-[310px] gap-2 rounded-xl border border-[var(--line-gold)] bg-[var(--surface-raised)] p-3 shadow-2xl"
              >
                <input
                  name="q"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={txt(lang, "Yo‘nalishni qidiring...", "Найти направление...", "Search a destination...")}
                  className="min-w-0 flex-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2 text-[15px] font-bold outline-none"
                />
                <button type="submit" aria-label={txt(lang, "Qidirish", "Искать", "Search")} className="gold-button rounded-md px-3 text-black">
                  <Search size={17} />
                </button>
              </form>
            )}
          </div>

          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              aria-label={ready && unreadCount > 0 ? txt(lang, `Bildirishnomalar, ${unreadCount} ta o‘qilmagan xabar`, `Уведомления, непрочитанных: ${unreadCount}`, `Notifications, ${unreadCount} unread`) : txt(lang, "Bildirishnomalar", "Уведомления", "Notifications")}
              aria-expanded={notificationsOpen}
              aria-controls="header-notifications"
              onClick={() => { setNotificationsOpen(!notificationsOpen); setSearchOpen(false); setProfileOpen(false); setMenuOpen(false); }}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-gold)]"
            >
              <Bell size={19} />
              {ready && unreadCount > 0 && <span aria-hidden="true" className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#1F7071] px-0.5 text-[12px] font-bold leading-none text-[#FFFFFF]">{unreadCount}</span>}
            </button>

            {notificationsOpen && <NotificationsDropdown onClose={() => setNotificationsOpen(false)} />}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label={txt(lang, "Profil menyusi", "Меню профиля", "Profile menu")}
              aria-expanded={profileOpen}
              onClick={() => { setProfileOpen(!profileOpen); setSearchOpen(false); setNotificationsOpen(false); setMenuOpen(false); }}
              className="header-profile-toggle flex h-11 items-center gap-2 rounded-xl border border-[var(--line-gold)] px-2"
            >
              <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-[var(--avatar)] text-[var(--accent)]">
                {avatar ? <Image src={avatar} alt="" width={32} height={32} unoptimized className="h-8 w-8 object-cover" /> : initials}
              </div>

              <span className="text-[15px] font-bold">
                {displayName}
              </span>

              <ChevronDown size={15} className="text-[var(--accent)]" />
            </button>

            {profileOpen && (
              <div className="header-profile-popover absolute right-0 top-[52px] w-[280px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] shadow-2xl">
                <div className="border-b border-[var(--line-soft)] p-4">
                  <p className="text-[16px] font-bold">
                    {displayName}
                  </p>
                  <p className="mt-1 text-[14px] font-bold text-[var(--muted)]">
                    {displayEmail}
                  </p>
                </div>

                <div className="p-2 text-[15px] font-bold">
                  <ProfileItem href="/bookings" icon={<CalendarDays size={16} />} text={txt(lang, "Mening bronlarim", "Мои брони", "My bookings")} />
                  <ProfileItem href="/favorites" icon={<Heart size={16} />} text={txt(lang, "Sevimli yo‘nalishlar", "Избранные направления", "Favorite destinations")} />
                  <ProfileItem href="/payments" icon={<Wallet size={16} />} text={txt(lang, "To‘lovlar tarixi", "История платежей", "Payment history")} />
                  <ProfileItem href="/messages" icon={<Mail size={16} />} text={txt(lang, "Xabarlar", "Сообщения", "Messages")} />
                  <ProfileItem href="/trip-builder" icon={<Compass size={16} />} text={txt(lang, "Sayohat tuzish", "Конструктор", "Trip builder")} />
                  <ProfileItem href="/admin" icon={<ClipboardList size={16} />} text={txt(lang, "Admin so‘rovlari", "Запросы админа", "Admin requests")} />

                  <ProfileItem href="/profile" icon={<Settings size={16} />} text={txt(lang, "Sozlamalar", "Настройки", "Settings")} />

                  {isSignedIn ? (
                    <button
                      type="button"
                      onClick={() => { signOut(); setProfileOpen(false); router.push("/login"); }}
                      className={profileItemClass + " text-[var(--booking-error)]"}
                    >
                      <LogOut size={16} className="shrink-0" aria-hidden="true" /> {txt(lang, "Chiqish", "Выйти", "Sign out")}
                    </button>
                  ) : (
                    <ProfileItem href="/login" icon={<LogIn size={16} />} text={txt(lang, "Kirish", "Войти", "Sign in")} />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function ProfileItem({
  href,
  icon,
  text,
}: {
  href: string;
  icon: React.ReactNode;
  text: string;
}) {
  return (
    <Link href={href} className={profileItemClass}>
      <span className="shrink-0 text-[var(--accent)]" aria-hidden="true">{icon}</span>
      {text}
    </Link>
  );
}
