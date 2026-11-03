"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMessages } from "@/context/MessagesContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import ThemeToggle from "./ThemeToggle";
import BrandLogo from "./BrandLogo";
import NotificationsDropdown from "./NotificationsDropdown";

import {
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
  LogOut,
} from "lucide-react";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount, ready } = useMessages();
  const { profile, isSignedIn, signOut } = useDemoAuth();
  const notificationsRef = useRef<HTMLDivElement>(null);
  const onDestinations = pathname === "/destinations";
  const onOffers = pathname === "/special-offers";
  const onBookings = pathname === "/bookings";
  const onHelp = pathname === "/help";
  const onHome = pathname === "/" || pathname === "/home";
  const displayName = isSignedIn && profile ? `${profile.firstName} ${profile.lastName}` : "Demo User";
  const displayEmail = isSignedIn && profile ? profile.email : "Namoyish profili";
  const initials = isSignedIn && profile ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase() : "DU";
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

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
    <header className="relative z-30 h-[64px] border-b border-[var(--line-gold)] bg-[var(--surface)]">
      <div className="mx-auto flex h-full w-[calc(100%-100px)] items-center justify-between gap-5">
        <BrandLogo />

        <nav aria-label="Asosiy navigatsiya" className="flex h-full items-center gap-5 whitespace-nowrap text-[12px] text-[var(--muted)]">
          <Link
            href="/home"
            className={`flex h-full items-center gap-2 ${onHome ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}
          >
            <House size={17} />
            Bosh sahifa
          </Link>

          <Link href="/destinations" className={`flex h-full items-center gap-2 ${onDestinations ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <Plane size={17} />
            Yo‘nalishlar
          </Link>

          <Link href="/special-offers" className={`flex h-full items-center gap-2 ${onOffers ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <Tag size={17} />
            Maxsus takliflar
          </Link>

          <Link href="/bookings" className={`flex h-full items-center gap-2 ${onBookings ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <CalendarDays size={17} />
            Mening bronlarim
          </Link>

          <Link href="/help" className={`flex h-full items-center gap-2 ${onHelp ? "border-b-2 border-[var(--accent)] text-[var(--accent)]" : "hover:text-[var(--accent)]"}`}>
            <CircleHelp size={17} />
            Yordam
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <div className="relative">
            <button
              type="button"
              aria-label="Qidiruvni ochish"
              aria-expanded={searchOpen}
              onClick={() => { setSearchOpen(!searchOpen); setNotificationsOpen(false); setProfileOpen(false); }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-gold)] hover:bg-[var(--hover)]"
            >
              <Search size={19} />
            </button>

            {searchOpen && (
              <form
                action={onDestinations || onOffers ? "/destinations" : "/home"}
                className="absolute right-0 top-12 flex w-[310px] gap-2 rounded-xl border border-[var(--line-gold)] bg-[var(--surface-raised)] p-3 shadow-2xl"
              >
                <input
                  name="q"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Yo‘nalishni qidiring..."
                  className="min-w-0 flex-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2 text-xs outline-none"
                />
                <button type="submit" aria-label="Qidirish" className="gold-button rounded-md px-3 text-black">
                  <Search size={17} />
                </button>
              </form>
            )}
          </div>

          <div className="relative" ref={notificationsRef}>
            <button
              type="button"
              aria-label={ready && unreadCount > 0 ? `Bildirishnomalar, ${unreadCount} ta o‘qilmagan xabar` : "Bildirishnomalar"}
              aria-expanded={notificationsOpen}
              aria-controls="header-notifications"
              onClick={() => { setNotificationsOpen(!notificationsOpen); setSearchOpen(false); setProfileOpen(false); }}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-gold)]"
            >
              <Bell size={19} />
              {ready && unreadCount > 0 && <span aria-hidden="true" className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#f5c65b] px-0.5 text-[10px] font-bold leading-none text-black">{unreadCount}</span>}
            </button>

            {notificationsOpen && <NotificationsDropdown onClose={() => setNotificationsOpen(false)} />}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Profil menyusi"
              aria-expanded={profileOpen}
              onClick={() => { setProfileOpen(!profileOpen); setSearchOpen(false); setNotificationsOpen(false); }}
              className="flex h-11 items-center gap-2 rounded-xl border border-[var(--line-gold)] px-2"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--avatar)] text-[var(--accent)]">
                {initials}
              </div>

              <span className="text-[12px]">
                {displayName}
              </span>

              <ChevronDown size={15} className="text-[var(--accent)]" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-[52px] w-[235px] overflow-hidden rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] shadow-2xl">
                <div className="border-b border-[var(--line-soft)] p-4">
                  <p className="text-sm font-semibold">
                    {displayName}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--muted)]">
                    {displayEmail}
                  </p>
                </div>

                <div className="p-2 text-[12px]">
                  <ProfileItem href="/bookings" icon={<CalendarDays size={16} />} text="Mening bronlarim" />
                  <ProfileItem href="/favorites" icon={<Heart size={16} />} text="Sevimli yo‘nalishlar" />
                  <ProfileItem href="/payments" icon={<Wallet size={16} />} text="To‘lovlar tarixi" />
                  <ProfileItem href="/messages" icon={<Mail size={16} />} text="Xabarlar" />

                  <div className="my-1 rounded-lg bg-[var(--selected)]">
                    <ProfileItem href="/profile" icon={<Settings size={16} />} text="Sozlamalar" />
                  </div>

                  {isSignedIn ? (
                    <button type="button" onClick={() => { signOut(); setProfileOpen(false); router.push("/login"); }} className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-[var(--muted)] hover:bg-[var(--hover)] hover:text-[var(--accent)]">
                      <LogOut size={16} /> Chiqish
                    </button>
                  ) : (
                    <ProfileItem href="/login" icon={<LogOut size={16} />} text="Kirish" />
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
    <Link href={href} className="flex w-full items-center gap-3 rounded-md px-3 py-3 text-left hover:bg-[var(--hover)]">
      <span className="text-[var(--accent)]">{icon}</span>
      {text}
    </Link>
  );
}
