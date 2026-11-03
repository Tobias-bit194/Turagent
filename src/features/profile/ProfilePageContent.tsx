"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Bell, Camera, CalendarDays, Check, ChevronRight, CircleHelp, CreditCard,
  Globe2, Heart, Mail, Pencil, Save, Settings, ShieldCheck, UserRound, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useFavorites } from "@/context/FavoritesContext";
import { useMessages } from "@/context/MessagesContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { demoBookings } from "@/data/bookings";
import { tours } from "@/data/tours";
import ThemeToggle from "@/features/header/ThemeToggle";

type Profile = { firstName: string; lastName: string; email: string; phone: string };
type Field = keyof Profile;
type Notices = { bookings: boolean; offers: boolean; travel: boolean; email: boolean };

const initialProfile: Profile = { firstName: "Demo", lastName: "User", email: "", phone: "" };
const initialNotices: Notices = { bookings: true, offers: false, travel: false, email: false };
const menu: { label: string; href: string; icon: LucideIcon }[] = [
  { label: "Profil ma’lumotlari", href: "/profile", icon: UserRound },
  { label: "Mening bronlarim", href: "/bookings", icon: CalendarDays },
  { label: "To‘lovlar tarixi", href: "/payments", icon: CreditCard },
  { label: "Sevimli yo‘nalishlar", href: "/favorites", icon: Heart },
  { label: "Xabarlar", href: "/messages", icon: Mail },
  { label: "Bildirishnomalar", href: "/profile#notifications", icon: Bell },
  { label: "Xavfsizlik", href: "/profile#security", icon: ShieldCheck },
  { label: "Sozlamalar", href: "/profile#settings", icon: Settings },
  { label: "Yordam", href: "/help", icon: CircleHelp },
];
const noticeOptions: { key: keyof Notices; label: string; icon: LucideIcon }[] = [
  { key: "bookings", label: "Bronlar haqida xabarlar", icon: CalendarDays },
  { key: "offers", label: "Maxsus takliflar", icon: Heart },
  { key: "travel", label: "Sayohat yangiliklari", icon: Globe2 },
  { key: "email", label: "Email bildirishnomalari", icon: Mail },
];

export default function ProfilePageContent() {
  const { slugs, ready } = useFavorites();
  const { unreadCount, ready: messagesReady } = useMessages();
  const { profile: storedProfile, saveProfile: saveDemoProfile } = useDemoAuth();
  const profile: Profile = storedProfile ?? initialProfile;
  const [draft, setDraft] = useState<Profile>(initialProfile);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [saved, setSaved] = useState(false);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState("");
  const [notices, setNotices] = useState<Notices>(initialNotices);

  function updateField(field: Field, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setSaved(false);
  }

  function startEditing() {
    setDraft(profile);
    setErrors({});
    setSaved(false);
    setEditing(true);
  }

  function cancelEditing() {
    setDraft(profile);
    setErrors({});
    setEditing(false);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const next: Profile = {
      firstName: draft.firstName.trim(), lastName: draft.lastName.trim(),
      email: draft.email.trim(), phone: draft.phone.trim(),
    };
    const nextErrors: Partial<Record<Field, string>> = {};
    if (!next.firstName) nextErrors.firstName = "Ismni kiriting.";
    if (!next.lastName) nextErrors.lastName = "Familiyani kiriting.";
    if (storedProfile && !next.email) nextErrors.email = "Email manzilingizni kiriting.";
    if (next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) nextErrors.email = "To‘g‘ri email manzilini kiriting.";
    if (next.phone && !/^\+?[0-9\s()\-]{7,20}$/.test(next.phone)) nextErrors.phone = "To‘g‘ri telefon raqamini kiriting.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    saveDemoProfile(next);
    setDraft(next);
    setEditing(false);
    setSaved(true);
  }

  function chooseAvatar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setAvatarError("PNG, JPEG yoki WebP rasmini tanlang.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Rasm hajmi 5 MB dan oshmasligi kerak.");
      return;
    }
    setAvatarError("");
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") setAvatar(reader.result); };
    reader.onerror = () => setAvatarError("Rasmni ochib bo‘lmadi. Boshqasini tanlang.");
    reader.readAsDataURL(file);
  }

  return (
    <main className="min-w-[1500px] pb-12">
      <section className="relative h-[188px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${tours[3].image}')` }} />
        <div className="profile-hero-shade absolute inset-0" />
        <div className="relative mx-auto w-[calc(100%-108px)] pt-7">
          <p className="text-[11px] font-semibold tracking-[6px] text-[#f5c65b]">— LUXURY TRAVEL</p>
          <h1 className="mt-1 font-serif text-[64px] leading-none"><span className="text-[#f5c65b]">Mening</span> profilim</h1>
          <p className="mt-2 text-[19px]">Profil va sozlamalar · namoyish sahifasi</p>
        </div>
      </section>

      <div className="mx-auto grid w-[calc(100%-108px)] grid-cols-[292px_minmax(0,1fr)_410px] items-start gap-[18px] pt-4">
        <aside aria-label="Shaxsiy kabinet menyusi" className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-1.5">
          <nav className="space-y-1">
            {menu.map(({ label, href, icon: Icon }, index) => (
              <Link key={href} href={href} aria-current={index === 0 ? "page" : undefined}
                className={`flex h-[52px] items-center gap-5 rounded-lg px-5 text-[14px] transition-colors ${index === 0 ? "bg-[var(--selected)] font-semibold text-[var(--accent)]" : "text-[var(--secondary)] hover:bg-[var(--hover)] hover:text-[var(--accent)]"}`}>
                <Icon size={22} className={index === 0 ? "text-[var(--accent)]" : "text-[var(--muted)]"} />
                <span>{label}</span>{href === "/messages" && messagesReady && unreadCount > 0 && <span aria-label={`${unreadCount} ta o‘qilmagan xabar`} className="ml-auto flex h-6 min-w-6 items-center justify-center rounded-full bg-[#f5c65b] px-1.5 text-[11px] font-semibold text-black">{unreadCount}</span>}{index === 0 && <ChevronRight size={16} className="ml-auto" />}
              </Link>
            ))}
          </nav>
          <p className="mt-2 border-t border-[var(--line-soft)] px-5 py-3 text-[11px] leading-4 text-[var(--muted)]">Demo profil faqat shu brauzerda saqlanadi.</p>
        </aside>

        <div className="min-w-0 space-y-3">
          <section id="profile-information" aria-labelledby="profile-heading" className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex items-start justify-between gap-4">
              <div><h2 id="profile-heading" className="text-[22px] font-semibold">Profil ma’lumotlari</h2><p className="mt-1 text-[13px] text-[var(--muted)]">Shaxsiy ma’lumotlaringizni shu sahifada tahrirlang</p></div>
              {!editing && <button type="button" onClick={startEditing} className="gold-button flex h-11 items-center gap-2 rounded-lg px-5 text-[13px] font-semibold text-black"><Pencil size={16} /> Tahrirlash</button>}
            </div>
            <p className="mt-4 rounded-lg border border-[var(--line-gold)] bg-[var(--surface-highlight)] px-3 py-2 text-[11px] leading-4 text-[var(--muted)]">Bu demo profil real akkauntga ulanmagan. Ism, familiya, email va telefon faqat shu brauzerda saqlanadi.</p>
            <div className="mt-5 grid grid-cols-[190px_minmax(0,1fr)] gap-5">
              <div className="flex flex-col items-center text-center">
                <label htmlFor="profile-avatar" aria-label="Rasmni o‘zgartirish" className="relative flex h-[152px] w-[152px] cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[var(--line-gold)] bg-[var(--avatar)] text-[var(--accent)] transition-[filter] hover:brightness-110">
                  {avatar ? <Image src={avatar} alt="Tanlangan avatar ko‘rinishi" fill unoptimized className="object-cover" /> : <Camera size={40} className="opacity-50" aria-label="Demo avatar" />}
                </label>
                <label htmlFor="profile-avatar" className="mt-3 cursor-pointer rounded-lg border border-[var(--line-gold)] px-4 py-2 text-[12px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--hover)]">Rasmni o‘zgartirish</label>
                <input id="profile-avatar" type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseAvatar} className="sr-only" />
                <p className="mt-2 text-[11px] text-[var(--muted)]">PNG, JPEG, WebP · 5 MB gacha</p>
                {avatar && <button type="button" onClick={() => { setAvatar(null); setAvatarError(""); }} className="mt-2 text-[11px] text-[var(--accent)] hover:underline">Rasmni bekor qilish</button>}
                {avatarError && <p role="alert" className="mt-2 text-[11px] text-[var(--booking-error)]">{avatarError}</p>}
              </div>
              <form onSubmit={saveProfile} noValidate className="grid grid-cols-2 items-start gap-x-4 gap-y-4">
                <ProfileField id="firstName" label="Ism" value={editing ? draft.firstName : profile.firstName} error={errors.firstName} editing={editing} required onChange={(value) => updateField("firstName", value)} />
                <ProfileField id="lastName" label="Familiya" value={editing ? draft.lastName : profile.lastName} error={errors.lastName} editing={editing} required onChange={(value) => updateField("lastName", value)} />
                <ProfileField id="email" label="Email" value={editing ? draft.email : profile.email} error={errors.email} editing={editing} type="email" placeholder="Kiritilmagan" onChange={(value) => updateField("email", value)} />
                <ProfileField id="phone" label="Telefon" value={editing ? draft.phone : profile.phone} error={errors.phone} editing={editing} type="tel" placeholder="Kiritilmagan" onChange={(value) => updateField("phone", value)} />
                <div className="col-span-2 min-h-10">
                  {editing ? <div className="flex justify-end gap-2"><button type="button" onClick={cancelEditing} className="flex items-center gap-2 rounded-lg border border-[var(--line)] px-4 py-2 text-[12px] hover:bg-[var(--hover)]"><X size={15} /> Bekor qilish</button><button type="submit" className="gold-button flex items-center gap-2 rounded-lg px-5 py-2 text-[12px] font-semibold text-black"><Save size={15} /> Saqlash</button></div> : saved ? <p role="status" className="flex items-center gap-2 text-[12px] text-[var(--accent)]"><Check size={16} /> O‘zgarishlar shu brauzerdagi demo profilda saqlandi.</p> : null}
                </div>
              </form>
            </div>
          </section>

          <div className="grid grid-cols-2 items-start gap-3">
            <section id="security" aria-labelledby="security-heading" className="scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
              <h2 id="security-heading" className="flex items-center gap-3 text-[18px] font-semibold"><ShieldCheck size={26} className="text-[var(--accent)]" /> Xavfsizlik</h2>
              <p className="mt-1 text-[11px] text-[var(--muted)]">Haqiqiy akkaunt funksiyalari ulanmagan.</p>
              <UnavailableSecurity title="Parolni o‘zgartirish" description="Demo versiyada mavjud emas" />
              <UnavailableSecurity title="Ikki bosqichli tasdiqlash" description="Demo versiyada mavjud emas" />
            </section>
            <section id="notifications" aria-labelledby="notifications-heading" className="scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
              <h2 id="notifications-heading" className="flex items-center gap-3 text-[18px] font-semibold"><Bell size={25} className="text-[var(--accent)]" /> Bildirishnomalar</h2>
              <p className="mt-1 text-[11px] text-[var(--muted)]">Faqat lokal demo tanlovlar. Xabarlar va obunalar o‘zgarmaydi.</p>
              <div className="mt-3 space-y-2">{noticeOptions.map(({ key, label, icon: Icon }) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 text-[12px]"><Icon size={17} className="shrink-0 text-[var(--accent)]" /><span className="min-w-0 flex-1">{label}</span><input type="checkbox" checked={notices[key]} onChange={() => setNotices((current) => ({ ...current, [key]: !current[key] }))} className="profile-switch" aria-label={label} /></label>
              ))}</div>
            </section>
          </div>
        </div>

        <aside className="space-y-3">
          <section className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 className="text-[18px] font-semibold">Demo hisob</h2>
            <p className="mt-2 text-[13px] text-[var(--accent)]">{profile.firstName} {profile.lastName}</p>
            <p className="mt-1 text-[11px] leading-4 text-[var(--muted)]">Sodiqlik darajasi va ballar haqida ma’lumot mavjud emas.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link href="/bookings" className="rounded-lg border border-[var(--line)] bg-[var(--surface-highlight)] p-3 transition-colors hover:border-[var(--line-gold)]"><span className="block text-[21px] font-semibold text-[var(--accent)]">{demoBookings.length}</span><span className="text-[11px] text-[var(--muted)]">Namuna bronlar</span></Link>
              <Link href="/favorites" className="rounded-lg border border-[var(--line)] bg-[var(--surface-highlight)] p-3 transition-colors hover:border-[var(--line-gold)]"><span className="block text-[21px] font-semibold text-[var(--accent)]">{ready ? slugs.length : "…"}</span><span className="text-[11px] text-[var(--muted)]">Sevimli yo‘nalishlar</span></Link>
            </div>
          </section>
          <section className="rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 className="flex items-center gap-2 text-[18px] font-semibold"><CalendarDays size={22} className="text-[var(--accent)]" /> Namuna bronlar</h2>
            <p className="mt-1 text-[11px] text-[var(--muted)]">Quyidagi yozuvlar haqiqiy faolligingiz emas.</p>
            <div className="mt-3 space-y-3">{demoBookings.map((booking) => {
              const tour = tours.find((item) => item.slug === booking.tourSlug);
              return <div key={booking.id} className="flex items-center gap-3 text-[12px]"><CalendarDays size={17} className="shrink-0 text-[var(--accent)]" /><span className="min-w-0 flex-1 truncate">{tour?.name ?? "Sayohat"} · {booking.id}</span><span className="shrink-0 text-[10px] text-[var(--muted)]">{booking.bookedAt}</span></div>;
            })}</div>
            <Link href="/bookings" className="mt-4 inline-flex items-center gap-1 text-[12px] text-[var(--accent)] hover:underline">Barcha namunalar <ChevronRight size={14} /></Link>
          </section>
          <section id="settings" className="scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 className="flex items-center gap-2 text-[18px] font-semibold"><Globe2 size={22} className="text-[var(--accent)]" /> Til va sozlamalar</h2>
            <p className="mt-1 text-[11px] text-[var(--muted)]">Saytning joriy ko‘rsatkichlari</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-[12px]"><div><dt className="text-[var(--muted)]">Til</dt><dd className="mt-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2">O‘zbekcha</dd></div><div><dt className="text-[var(--muted)]">Narx valyutasi</dt><dd className="mt-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2">USD</dd></div><div className="col-span-2"><dt className="text-[var(--muted)]">Vaqt mintaqasi</dt><dd className="mt-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2">Avtomatik · brauzer vaqti</dd></div></dl>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--line-soft)] pt-3"><div><p className="text-[12px] font-semibold">Rang mavzusi</p><p className="text-[11px] text-[var(--muted)]">Butun sayt uchun</p></div><ThemeToggle /></div>
          </section>
        </aside>
      </div>
    </main>
  );
}

function ProfileField({ id, label, value, error, editing, onChange, type = "text", placeholder, required = false }: {
  id: Field; label: string; value: string; error?: string; editing: boolean;
  onChange: (value: string) => void; type?: string; placeholder?: string; required?: boolean;
}) {
  return <div><label htmlFor={`profile-${id}`} className="mb-1.5 block text-[12px]">{label}{required && editing ? " *" : ""}</label><input id={`profile-${id}`} name={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} disabled={!editing} placeholder={placeholder} required={required} aria-invalid={!!error} aria-describedby={error ? `profile-${id}-error` : undefined} className="h-11 w-full rounded-md border border-[var(--line)] bg-[var(--input)] px-3 text-[13px] text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--line-gold)] disabled:opacity-80" />{error && <p id={`profile-${id}-error`} role="alert" className="mt-1 text-[11px] text-[var(--booking-error)]">{error}</p>}</div>;
}

function UnavailableSecurity({ title, description }: { title: string; description: string }) {
  return <div className="mt-3 flex items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface-highlight)] px-3 py-2.5 opacity-75"><ShieldCheck size={19} className="shrink-0 text-[var(--accent)]" /><div><p className="text-[12px] font-medium">{title}</p><p className="text-[10px] text-[var(--muted)]">{description}</p></div></div>;
}
