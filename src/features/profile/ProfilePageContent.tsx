"use client";



import Link from "next/link";
import MyTrips from "./MyTrips";
import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Bell, Camera, CalendarDays, Check, ChevronRight, CircleHelp, CreditCard,
  Globe2, Heart, Mail, Pencil, Save, Settings, ShieldCheck, Star, UserRound, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useFavorites } from "@/context/FavoritesContext";
import { useMessages } from "@/context/MessagesContext";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { demoBookings } from "@/data/bookings";
import CatalogStatus from "@/features/catalog/CatalogStatus";
import { useTours } from "@/context/CatalogContext";
import LanguageToggle from "@/features/header/LanguageToggle";
import { getReviewsServerSnapshot, getReviewsSnapshot, saveReviewLocally, subscribeReviews } from "@/features/profile/customerReviews";
import ThemeToggle from "@/features/header/ThemeToggle";
import { languageOptions, txt } from "@/i18n/text";

type Profile = { firstName: string; lastName: string; email: string; phone: string };
type Field = keyof Profile;
type Notices = { bookings: boolean; offers: boolean; travel: boolean; email: boolean };

const initialProfile: Profile = { firstName: "Demo", lastName: "User", email: "", phone: "" };
const initialNotices: Notices = { bookings: true, offers: false, travel: false, email: false };
const menu: { id: string; href: string; icon: LucideIcon }[] = [
  { id: "profile", href: "/profile", icon: UserRound },
  { id: "bookings", href: "/bookings", icon: CalendarDays },
  { id: "payments", href: "/payments", icon: CreditCard },
  { id: "favorites", href: "/favorites", icon: Heart },
  { id: "messages", href: "/messages", icon: Mail },
  { id: "trips", href: "/profile#my-trips", icon: Globe2 },
  { id: "reviews", href: "/profile#reviews", icon: Star },
  { id: "notices", href: "/profile#notifications", icon: Bell },
  { id: "security", href: "/profile#security", icon: ShieldCheck },
  { id: "settings", href: "/profile#settings", icon: Settings },
  { id: "help", href: "/help", icon: CircleHelp },
];
const noticeOptions: { key: keyof Notices; id: string; icon: LucideIcon }[] = [
  { key: "bookings", id: "bookings", icon: CalendarDays },
  { key: "offers", id: "offers", icon: Heart },
  { key: "travel", id: "travel", icon: Globe2 },
  { key: "email", id: "email", icon: Mail },
];

function resizeAvatar(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const image = new window.Image();
      image.onerror = () => reject(new Error("image"));
      image.onload = () => {
        const max = 320;
        const scale = Math.min(1, max / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("canvas"));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfilePageContent() {
  const { tours } = useTours();
  const { slugs, ready } = useFavorites();
  const { unreadCount, ready: messagesReady } = useMessages();
  const { profile: storedProfile, saveProfile: saveDemoProfile, avatar, saveAvatar } = useDemoAuth();
  const lang = useLang();
  const profile: Profile = storedProfile ?? initialProfile;
  const [draft, setDraft] = useState<Profile>(initialProfile);
  const [editing, setEditing] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [saved, setSaved] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [notices, setNotices] = useState<Notices>(initialNotices);
  const reviews = useSyncExternalStore(subscribeReviews, getReviewsSnapshot, getReviewsServerSnapshot);
  const [reviewTour, setReviewTour] = useState("");
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [reviewSaved, setReviewSaved] = useState(false);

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
    if (!next.firstName) nextErrors.firstName = txt(lang, "Ismni kiriting.", "Введите имя.", "Enter a first name.");
    if (!next.lastName) nextErrors.lastName = txt(lang, "Familiyani kiriting.", "Введите фамилию.", "Enter a last name.");
    if (storedProfile && !next.email) nextErrors.email = txt(lang, "Email manzilingizni kiriting.", "Введите адрес email.", "Enter your email address.");
    if (next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) nextErrors.email = txt(lang, "To‘g‘ri email manzilini kiriting.", "Введите корректный email.", "Enter a valid email address.");
    if (next.phone && !/^\+?[0-9\s()\-]{7,20}$/.test(next.phone)) nextErrors.phone = txt(lang, "To‘g‘ri telefon raqamini kiriting.", "Введите корректный номер телефона.", "Enter a valid phone number.");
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
      setAvatarError(txt(lang, "PNG, JPEG yoki WebP rasmini tanlang.", "Выберите изображение PNG, JPEG или WebP.", "Choose a PNG, JPEG, or WebP image."));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError(txt(lang, "Rasm hajmi 5 MB dan oshmasligi kerak.", "Размер изображения не должен превышать 5 МБ.", "The image must be 5 MB or smaller."));
      return;
    }
    setAvatarError("");
    resizeAvatar(file).then((dataUrl) => {
      const stored = saveAvatar(dataUrl);
      if (!stored) setAvatarError(txt(lang, "Rasmni shu brauzerda saqlab bo‘lmadi.", "Не удалось сохранить изображение в этом браузере.", "The image could not be saved in this browser."));
    }).catch(() => setAvatarError(txt(lang, "Rasmni ochib bo‘lmadi. Boshqasini tanlang.", "Не удалось открыть изображение. Выберите другое.", "The image could not be opened. Choose another one.")));
  }

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = reviewText.trim();
    if (!reviewTour) {
      setReviewError(txt(lang, "Sharh uchun yo‘nalishni tanlang.", "Выберите направление для отзыва.", "Choose a destination for the review."));
      setReviewSaved(false);
      return;
    }
    if (reviewRating < 1) {
      setReviewError(txt(lang, "1 dan 5 gacha baho qo‘ying.", "Поставьте оценку от 1 до 5.", "Give a rating from 1 to 5."));
      setReviewSaved(false);
      return;
    }
    if (text.length < 10) {
      setReviewError(txt(lang, "Sharh kamida 10 ta belgidan iborat bo‘lsin.", "Отзыв должен содержать не меньше 10 символов.", "The review must be at least 10 characters."));
      setReviewSaved(false);
      return;
    }
    const authorName = `${profile.firstName} ${profile.lastName}`.trim() || "Demo User";
    const saved = saveReviewLocally({
      id: `REV-${Date.now().toString().slice(-6)}`,
      tourSlug: reviewTour,
      rating: reviewRating,
      text,
      authorName,
      createdAt: new Date().toISOString(),
    });
    if (!saved) {
      setReviewError(txt(lang, "Sharhni shu brauzerda saqlab bo‘lmadi.", "Не удалось сохранить отзыв в этом браузере.", "The review could not be saved in this browser."));
      setReviewSaved(false);
      return;
    }
    setReviewTour("");
    setReviewRating(0);
    setReviewText("");
    setReviewError("");
    setReviewSaved(true);
  }

  const menuLabel = (id: string) => txt(lang,
    { trips: "Mening sayohatlarim", profile: "Profil ma’lumotlari", bookings: "Mening bronlarim", payments: "To‘lovlar tarixi", favorites: "Sevimli yo‘nalishlar", messages: "Xabarlar", reviews: "Sharh yozish", notices: "Bildirishnomalar", security: "Xavfsizlik", settings: "Sozlamalar", help: "Yordam" }[id] ?? id,
    { trips: "Мои путешествия", profile: "Данные профиля", bookings: "Мои брони", payments: "История платежей", favorites: "Избранное", messages: "Сообщения", reviews: "Написать отзыв", notices: "Уведомления", security: "Безопасность", settings: "Настройки", help: "Помощь" }[id] ?? id,
    { trips: "My trips", profile: "Profile details", bookings: "My bookings", payments: "Payment history", favorites: "Favorites", messages: "Messages", reviews: "Write a review", notices: "Notifications", security: "Security", settings: "Settings", help: "Help" }[id] ?? id,
  );
  const noticeLabel = (id: string) => txt(lang,
    { bookings: "Bronlar haqida xabarlar", offers: "Maxsus takliflar", travel: "Sayohat yangiliklari", email: "Email bildirishnomalari" }[id] ?? id,
    { bookings: "Сообщения о бронях", offers: "Спецпредложения", travel: "Новости путешествий", email: "Email-уведомления" }[id] ?? id,
    { bookings: "Booking messages", offers: "Special offers", travel: "Travel news", email: "Email notifications" }[id] ?? id,
  );
  const currentLanguage = languageOptions.find((option) => option.id === lang)?.label ?? lang;

  return (
    <main className="cp-main pb-12">
      <section className="cp-hero relative h-[188px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${"/images/home/santorini.webp"}')` }} />
        <div className="profile-hero-shade absolute inset-0" />
        <div className="cp-hero-inner relative mx-auto w-[calc(100%-108px)] pt-7">
          <p className="text-[15px] font-semibold tracking-[6px] text-[#1F7071]">— LUXURY TRIP</p>
          <h1 className="mt-1 font-serif text-[64px] leading-none"><span className="text-[#1F7071]">{txt(lang, "Mening", "Мой", "My")}</span> {txt(lang, "profilim", "профиль", "profile")}</h1>
          <p className="mt-2 text-[23px] font-medium">{txt(lang, "Profil va sozlamalar · namoyish sahifasi", "Профиль и настройки · демонстрационная страница", "Profile and settings · demo page")}</p>
        </div>
      </section>

      <div className="cp-wrap mx-auto grid w-[calc(100%-108px)] grid-cols-[320px_minmax(0,1fr)_410px] cp-profile-layout items-start gap-[18px] pt-4">
        <aside aria-label={txt(lang, "Shaxsiy kabinet menyusi", "Меню личного кабинета", "Account menu")} className="cp-panel rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-1.5">
          <nav className="space-y-1">
            {menu.map(({ id, href, icon: Icon }, index) => (
              <Link key={href} href={href} aria-current={index === 0 ? "page" : undefined}
                className={`flex h-[56px] items-center gap-4 rounded-lg px-4 text-[18px] font-medium transition-colors ${index === 0 ? "bg-[var(--selected)] font-semibold text-[var(--accent)]" : "text-[var(--secondary)] hover:bg-[var(--hover)] hover:text-[var(--accent)]"}`}>
                <Icon size={22} className={index === 0 ? "text-[var(--accent)]" : "text-[var(--muted)]"} />
                <span>{menuLabel(id)}</span>{href === "/messages" && messagesReady && unreadCount > 0 && <span aria-label={txt(lang, `${unreadCount} ta o‘qilmagan xabar`, `Непрочитанных: ${unreadCount}`, `${unreadCount} unread messages`)} className="ml-auto flex h-6 min-w-6 items-center justify-center rounded-full bg-[#1F7071] px-1.5 text-[15px] font-semibold text-[#FFFFFF]">{unreadCount}</span>}{index === 0 && <ChevronRight size={16} className="ml-auto" />}
              </Link>
            ))}
          </nav>
          <p className="mt-2 border-t border-[var(--line-soft)] px-5 py-3 text-[15px] font-medium leading-5 text-[var(--muted)]">{txt(lang, "Demo profil faqat shu brauzerda saqlanadi.", "Демопрофиль хранится только в этом браузере.", "The demo profile is stored only in this browser.")}</p>
        </aside>

        <div className="min-w-0 space-y-3">
          <section id="profile-information" aria-labelledby="profile-heading" className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5">
            <div className="flex items-start justify-between gap-4">
              <div><h2 id="profile-heading" className="text-[26px] font-semibold">{menuLabel("profile")}</h2><p className="mt-1 text-[17px] font-medium text-[var(--muted)]">{txt(lang, "Shaxsiy ma’lumotlaringizni shu sahifada tahrirlang", "Редактируйте личные данные на этой странице", "Edit your personal details on this page")}</p></div>
              {!editing && <button type="button" onClick={startEditing} className="cp-action gold-button flex h-11 items-center gap-2 rounded-lg px-5 text-[17px] font-semibold text-black"><Pencil size={16} /> {txt(lang, "Tahrirlash", "Редактировать", "Edit")}</button>}
            </div>
            <p className="mt-4 rounded-lg border border-[var(--line-gold)] bg-[var(--surface-highlight)] px-3 py-2 text-[15px] font-medium leading-5 text-[var(--muted)]">{txt(lang, "Bu demo profil real akkauntga ulanmagan. Ism, familiya, email, telefon va rasm faqat shu brauzerda saqlanadi.", "Этот демопрофиль не связан с настоящим аккаунтом. Имя, фамилия, email, телефон и фото хранятся только в этом браузере.", "This demo profile is not a real account. Name, email, phone, and photo are stored only in this browser.")}</p>
            <div className="mt-5 grid grid-cols-[190px_minmax(0,1fr)] cp-personal-form gap-5">
              <div className="flex flex-col items-center text-center">
                <label htmlFor="profile-avatar" aria-label={txt(lang, "Rasmni o‘zgartirish", "Изменить фото", "Change photo")} className="relative flex h-[152px] w-[152px] cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-[var(--line-gold)] bg-[var(--avatar)] text-[var(--accent)] transition-[filter] hover:brightness-110">
                  {avatar ? <Image src={avatar} alt={txt(lang, "Saqlangan profil rasmi", "Сохранённое фото профиля", "Saved profile photo")} fill unoptimized className="object-cover" /> : <Camera size={40} className="opacity-50" aria-hidden="true" />}
                </label>
                <label htmlFor="profile-avatar" className="mt-3 cursor-pointer rounded-lg border border-[var(--line-gold)] px-4 py-2 text-[16px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--hover)]">{txt(lang, "Rasmni o‘zgartirish", "Изменить фото", "Change photo")}</label>
                <input id="profile-avatar" type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseAvatar} className="sr-only" />
                <p className="mt-2 text-[15px] font-medium text-[var(--muted)]">{txt(lang, "PNG, JPEG, WebP · 5 MB gacha. Rasm shu brauzerda saqlanadi.", "PNG, JPEG, WebP · до 5 МБ. Фото сохраняется в этом браузере.", "PNG, JPEG, WebP · up to 5 MB. The photo is saved in this browser.")}</p>
                {avatar && <button type="button" onClick={() => { saveAvatar(null); setAvatarError(""); }} className="cp-action mt-2 text-[15px] font-medium text-[var(--accent)] hover:underline">{txt(lang, "Rasmni olib tashlash", "Удалить фото", "Remove photo")}</button>}
                {avatarError && <p role="alert" className="mt-2 text-[15px] font-medium text-[var(--booking-error)]">{avatarError}</p>}
              </div>
              <form onSubmit={saveProfile} noValidate className="grid grid-cols-2 items-start gap-x-4 gap-y-4">
                <ProfileField id="firstName" label={txt(lang, "Ism", "Имя", "First name")} value={editing ? draft.firstName : profile.firstName} error={errors.firstName} editing={editing} required onChange={(value) => updateField("firstName", value)} />
                <ProfileField id="lastName" label={txt(lang, "Familiya", "Фамилия", "Last name")} value={editing ? draft.lastName : profile.lastName} error={errors.lastName} editing={editing} required onChange={(value) => updateField("lastName", value)} />
                <ProfileField id="email" label="Email" value={editing ? draft.email : profile.email} error={errors.email} editing={editing} type="email" placeholder={txt(lang, "Kiritilmagan", "Не указано", "Not provided")} onChange={(value) => updateField("email", value)} />
                <ProfileField id="phone" label={txt(lang, "Telefon", "Телефон", "Phone")} value={editing ? draft.phone : profile.phone} error={errors.phone} editing={editing} type="tel" placeholder={txt(lang, "Kiritilmagan", "Не указано", "Not provided")} onChange={(value) => updateField("phone", value)} />
                <div className="col-span-2 min-h-10">
                  {editing ? <div className="flex justify-end gap-2"><button type="button" onClick={cancelEditing} className="cp-action flex items-center gap-2 rounded-lg border border-[var(--line)] px-4 py-2 text-[16px] font-medium hover:bg-[var(--hover)]"><X size={15} /> {txt(lang, "Bekor qilish", "Отмена", "Cancel")}</button><button type="submit" className="cp-action gold-button flex items-center gap-2 rounded-lg px-5 py-2 text-[16px] font-semibold text-black"><Save size={15} /> {txt(lang, "Saqlash", "Сохранить", "Save")}</button></div> : saved ? <p role="status" className="flex items-center gap-2 text-[16px] font-medium text-[var(--accent)]"><Check size={16} /> {txt(lang, "O‘zgarishlar shu brauzerdagi demo profilda saqlandi.", "Изменения сохранены в демопрофиле этого браузера.", "Changes were saved in this browser’s demo profile.")}</p> : null}
                </div>
              </form>
            </div>
          </section>

          <MyTrips />

          <section id="reviews" aria-labelledby="reviews-heading" className="cp-panel scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 id="reviews-heading" className="flex items-center gap-3 text-[22px] font-semibold"><Star size={24} className="text-[var(--accent)]" /> {menuLabel("reviews")}</h2>
            <p className="mt-1 text-[17px] font-medium text-[var(--muted)]">{txt(lang, "Yo‘nalishga baho va sharh yozing. U shu brauzerdagi kabinetda saqlanadi va serverga yuborilmaydi.", "Поставьте оценку и напишите отзыв о направлении. Он сохранится в кабинете этого браузера и не отправляется на сервер.", "Rate a destination and write a review. It stays in this browser and is not sent to a server.")}</p>
            <CatalogStatus />
            <form onSubmit={submitReview} noValidate className="mt-4 grid gap-3">
              <div>
                <label htmlFor="review-tour" className="mb-1.5 block text-[16px] font-medium">{txt(lang, "Yo‘nalish", "Направление", "Destination")}</label>
                <select id="review-tour" value={reviewTour} onChange={(event) => { setReviewTour(event.target.value); setReviewError(""); setReviewSaved(false); }} className="cp-input h-11 w-full rounded-md border border-[var(--line)] bg-[var(--input)] px-3 text-[17px] text-[var(--foreground)] outline-none focus:border-[var(--line-gold)]">
                  <option value="">{txt(lang, "Yo‘nalishni tanlang", "Выберите направление", "Choose a destination")}</option>
                  {tours.map((tour) => <option key={tour.slug} value={tour.slug}>{tour.name}, {tour.country}</option>)}
                </select>
              </div>
              <div>
                <p id="review-rating-label" className="mb-1.5 text-[16px] font-medium">{txt(lang, "Baho", "Оценка", "Rating")}</p>
                <div className="flex gap-1" role="group" aria-labelledby="review-rating-label">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button key={value} type="button" aria-label={txt(lang, `${value} yulduz`, `${value} из 5`, `${value} stars`)} aria-pressed={reviewRating === value} onClick={() => { setReviewRating(value); setReviewError(""); setReviewSaved(false); }} className="cp-action flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] hover:border-[var(--accent)]">
                      <Star size={18} className={value <= reviewRating ? "fill-[var(--accent)] text-[var(--accent)]" : "text-[var(--muted)]"} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="review-text" className="mb-1.5 block text-[16px] font-medium">{txt(lang, "Sharh", "Отзыв", "Review")}</label>
                <textarea id="review-text" value={reviewText} onChange={(event) => { setReviewText(event.target.value); setReviewError(""); setReviewSaved(false); }} rows={4} className="cp-input w-full resize-none rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-3 text-[17px] text-[var(--foreground)] outline-none focus:border-[var(--line-gold)]" placeholder={txt(lang, "Sayohat haqidagi fikringizni yozing", "Напишите мнение о поездке", "Write your opinion about the trip")} />
              </div>
              {reviewError && <p role="alert" className="text-[15px] font-medium text-[var(--booking-error)]">{reviewError}</p>}
              {reviewSaved && <p role="status" className="flex items-center gap-2 text-[16px] font-medium text-[var(--accent)]"><Check size={16} /> {txt(lang, "Sharh shu brauzerdagi kabinetda saqlandi.", "Отзыв сохранён в кабинете этого браузера.", "The review is saved in this browser.")}</p>}
              <button type="submit" className="cp-action gold-button flex h-11 w-fit items-center gap-2 rounded-lg px-5 text-[17px] font-semibold text-black"><Save size={16} /> {txt(lang, "Sharhni saqlash", "Сохранить отзыв", "Save review")}</button>
            </form>
            <div className="mt-5 space-y-3">
              <h3 className="text-[18px] font-semibold">{txt(lang, "Saqlangan sharhlar", "Сохранённые отзывы", "Saved reviews")}</h3>
              {reviews.length === 0 ? <p className="text-[17px] font-medium text-[var(--muted)]">{txt(lang, "Hali sharh yo‘q.", "Отзывов пока нет.", "There are no reviews yet.")}</p> : reviews.map((review) => {
                const tour = tours.find((item) => item.slug === review.tourSlug);
                return (
                  <article key={review.id} className="cp-panel rounded-lg border border-[var(--line)] bg-[var(--surface-highlight)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[18px] font-semibold">{tour ? `${tour.name}, ${tour.country}` : review.tourSlug}</p>
                      <p className="shrink-0 text-[15px] font-medium text-[var(--muted)]">{review.createdAt.slice(0, 10)}</p>
                    </div>
                    <p className="mt-1 flex gap-1" aria-label={txt(lang, `${review.rating} yulduz`, `${review.rating} из 5`, `${review.rating} stars`)}>
                      {[1, 2, 3, 4, 5].map((value) => <Star key={value} size={16} className={value <= review.rating ? "fill-[var(--accent)] text-[var(--accent)]" : "text-[var(--muted)]"} />)}
                    </p>
                    <p className="mt-2 text-[17px] font-medium leading-6">{review.text}</p>
                    <p className="mt-2 text-[15px] font-medium text-[var(--muted)]">{review.authorName}</p>
                  </article>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-2 items-start gap-3">
            <section id="security" aria-labelledby="security-heading" className="cp-panel scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
              <h2 id="security-heading" className="flex items-center gap-3 text-[22px] font-semibold"><ShieldCheck size={26} className="text-[var(--accent)]" /> {menuLabel("security")}</h2>
              <p className="mt-1 text-[15px] font-medium text-[var(--muted)]">{txt(lang, "Haqiqiy akkaunt funksiyalari ulanmagan.", "Функции настоящего аккаунта не подключены.", "Real account features are not connected.")}</p>
              <UnavailableSecurity title={txt(lang, "Parolni o‘zgartirish", "Сменить пароль", "Change password")} description={txt(lang, "Demo versiyada mavjud emas", "Недоступно в демоверсии", "Not available in the demo")} />
              <UnavailableSecurity title={txt(lang, "Ikki bosqichli tasdiqlash", "Двухэтапное подтверждение", "Two-step verification")} description={txt(lang, "Demo versiyada mavjud emas", "Недоступно в демоверсии", "Not available in the demo")} />
            </section>
            <section id="notifications" aria-labelledby="notifications-heading" className="cp-panel scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
              <h2 id="notifications-heading" className="flex items-center gap-3 text-[22px] font-semibold"><Bell size={25} className="text-[var(--accent)]" /> {menuLabel("notices")}</h2>
              <p className="mt-1 text-[15px] font-medium text-[var(--muted)]">{txt(lang, "Faqat lokal demo tanlovlar. Xabarlar va obunalar o‘zgarmaydi.", "Только локальные демовыборы. Сообщения и подписки не меняются.", "Local demo choices only. Messages and subscriptions do not change.")}</p>
              <div className="mt-3 space-y-2">{noticeOptions.map(({ key, id, icon: Icon }) => (
                <label key={key} className="flex cursor-pointer items-center gap-2 text-[16px] font-medium"><Icon size={17} className="shrink-0 text-[var(--accent)]" /><span className="min-w-0 flex-1">{noticeLabel(id)}</span><input type="checkbox" checked={notices[key]} onChange={() => setNotices((current) => ({ ...current, [key]: !current[key] }))} className="cp-checkbox profile-switch" aria-label={noticeLabel(id)} /></label>
              ))}</div>
            </section>
          </div>
        </div>

        <aside className="space-y-3">
          <section className="cp-panel rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 className="text-[22px] font-semibold">{txt(lang, "Demo hisob", "Демосчёт", "Demo account")}</h2>
            <p className="mt-2 text-[17px] font-semibold text-[var(--accent)]">{profile.firstName} {profile.lastName}</p>
            <p className="mt-1 text-[15px] font-medium leading-5 text-[var(--muted)]">{txt(lang, "Sodiqlik darajasi va ballar haqida ma’lumot mavjud emas.", "Сведений об уровне лояльности и баллах нет.", "Loyalty level and points are not available.")}</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link href="/bookings" className="rounded-lg border border-[var(--line)] bg-[var(--surface-highlight)] p-3 transition-colors hover:border-[var(--line-gold)]"><span className="block text-[23px] font-semibold text-[var(--accent)]">{demoBookings.length}</span><span className="text-[15px] font-medium text-[var(--muted)]">{txt(lang, "Namuna bronlar", "Примеры броней", "Sample bookings")}</span></Link>
              <Link href="/favorites" className="rounded-lg border border-[var(--line)] bg-[var(--surface-highlight)] p-3 transition-colors hover:border-[var(--line-gold)]"><span className="block text-[23px] font-semibold text-[var(--accent)]">{ready ? slugs.length : "…"}</span><span className="text-[15px] font-medium text-[var(--muted)]">{menuLabel("favorites")}</span></Link>
            </div>
          </section>
          <section className="cp-panel rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 className="flex items-center gap-2 text-[22px] font-semibold"><CalendarDays size={22} className="text-[var(--accent)]" /> {txt(lang, "Namuna bronlar", "Примеры броней", "Sample bookings")}</h2>
            <p className="mt-1 text-[15px] font-medium text-[var(--muted)]">{txt(lang, "Quyidagi yozuvlar haqiqiy faolligingiz emas.", "Эти записи не отражают вашу настоящую активность.", "These records are not your real activity.")}</p>
            <div className="mt-3 space-y-3">{demoBookings.map((booking) => {
              const tour = tours.find((item) => item.slug === booking.tourSlug);
              return <div key={booking.id} className="flex items-center gap-3 text-[16px] font-medium"><CalendarDays size={17} className="shrink-0 text-[var(--accent)]" /><span className="min-w-0 flex-1 truncate">{tour?.name ?? txt(lang, "Sayohat", "Путешествие", "Trip")} · {booking.id}</span><span className="shrink-0 text-[16px] font-semibold text-[var(--muted)]">{booking.bookedAt}</span></div>;
            })}</div>
            <Link href="/bookings" className="mt-4 inline-flex items-center gap-1 text-[16px] font-medium text-[var(--accent)] hover:underline">{txt(lang, "Barcha namunalar", "Все примеры", "All samples")} <ChevronRight size={14} /></Link>
          </section>
          <section id="settings" className="cp-panel scroll-mt-5 rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
            <h2 className="flex items-center gap-2 text-[22px] font-semibold"><Globe2 size={22} className="text-[var(--accent)]" /> {txt(lang, "Til va sozlamalar", "Язык и настройки", "Language and settings")}</h2>
            <p className="mt-1 text-[15px] font-medium text-[var(--muted)]">{txt(lang, "Saytning joriy ko‘rsatkichlari", "Текущие параметры сайта", "Current site settings")}</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-[16px] font-medium"><div><dt className="text-[var(--muted)]">{txt(lang, "Til", "Язык", "Language")}</dt><dd className="mt-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2">{currentLanguage}</dd></div><div><dt className="text-[var(--muted)]">{txt(lang, "Narx valyutasi", "Валюта цены", "Price currency")}</dt><dd className="mt-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2">USD</dd></div><div className="col-span-2"><dt className="text-[var(--muted)]">{txt(lang, "Vaqt mintaqasi", "Часовой пояс", "Time zone")}</dt><dd className="mt-1 rounded-md border border-[var(--line)] bg-[var(--input)] px-3 py-2">{txt(lang, "Avtomatik · brauzer vaqti", "Автоматически · время браузера", "Automatic · browser time")}</dd></div></dl>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--line-soft)] pt-3"><div><p className="text-[16px] font-semibold">{txt(lang, "Til va rang mavzusi", "Язык и цветовая тема", "Language and color theme")}</p><p className="text-[15px] font-medium text-[var(--muted)]">{txt(lang, "Butun sayt uchun", "Для всего сайта", "For the whole site")}</p></div><div className="flex items-center gap-2"><LanguageToggle /><ThemeToggle /></div></div>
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
  return <div><label htmlFor={`profile-${id}`} className="mb-1.5 block text-[16px] font-medium">{label}{required && editing ? " *" : ""}</label><input id={`profile-${id}`} name={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} disabled={!editing} placeholder={placeholder} required={required} aria-invalid={!!error} aria-describedby={error ? `profile-${id}-error` : undefined} className="cp-input h-11 w-full rounded-md border border-[var(--line)] bg-[var(--input)] px-3 text-[17px] font-medium text-[var(--foreground)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--line-gold)] disabled:opacity-80" />{error && <p id={`profile-${id}-error`} role="alert" className="mt-1 text-[15px] font-medium text-[var(--booking-error)]">{error}</p>}</div>;
}

function UnavailableSecurity({ title, description }: { title: string; description: string }) {
  return <div className="cp-panel mt-3 flex items-center gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface-highlight)] px-3 py-2.5 opacity-75"><ShieldCheck size={19} className="shrink-0 text-[var(--accent)]" /><div><p className="text-[16px] font-semibold">{title}</p><p className="text-[16px] font-semibold text-[var(--muted)]">{description}</p></div></div>;
}
