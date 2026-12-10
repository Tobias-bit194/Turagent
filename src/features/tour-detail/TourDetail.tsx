"use client";

import { tourImage } from "@/features/layout/travelPresentation";

import Image from "@/features/catalog/SafeImage";
import { useBackendResource } from "@/context/useBackendResource";
import type { CustomerReview } from "@/types/review";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, Images, Info, MapPin, Tag, Ticket } from "lucide-react";

import FavoriteButton from "@/features/favorites/FavoriteButton";
import CustomerShell from "@/features/layout/CustomerShell";
import type { Tour } from "@/types/tour";
import { useLang } from "@/context/LanguageContext";
import { localizeTour } from "@/i18n/content";
import { txt } from "@/i18n/text";

type Tab = "overview" | "gallery" | "price";

const tabs: { id: Tab; icon: typeof Info }[] = [
  { id: "overview", icon: Info },
  { id: "gallery", icon: Images },
  { id: "price", icon: Ticket },
];

function TourGallery({ tour, large = false }: { tour: Tour; large?: boolean }) {
  const lang = useLang();
  const images = [tourImage(tour), ...(tour.galleryImages ?? [])];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section data-gallery-count={images.length} aria-label={txt(lang, `${tour.name} rasmlari`, `Фото ${tour.name}`, `${tour.name} photos`)}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-[25px] font-semibold"><Images size={24} className="text-[var(--accent)]" /> {txt(lang, "Galereya", "Галерея", "Gallery")}</h2>
        <span className="rounded-md border border-[var(--line-gold)] px-3 py-1.5 text-[14px] text-[var(--secondary)]">{txt(lang, `${images.length} ta rasm`, `${images.length} фото`, `${images.length} photos`)}</span>
      </div>
      <div className={`cp-gallery-photo relative overflow-hidden rounded-xl border border-[var(--line-gold)] bg-[var(--surface)] ${large ? "h-[390px]" : "h-[225px]"}`}>
        <Image src={images[activeIndex]} alt={txt(lang, `${tour.name} manzarasi, ${activeIndex + 1}-rasm`, `${tour.name}, фото ${activeIndex + 1}`, `${tour.name}, photo ${activeIndex + 1}`)} fill sizes="(max-width: 900px) calc(100vw - 32px), (max-width: 1400px) 65vw, 1000px" className="object-cover" />
      </div>
      {images.length > 1 && <div className="cp-gallery-thumbs mt-3 flex gap-3" aria-label={txt(lang, "Rasmni tanlash", "Выбор фотографии", "Choose a photo")}>
        {images.map((image, index) => <button
          type="button" key={`${image}-${index}`} onClick={() => setActiveIndex(index)}
          aria-label={txt(lang, `${index + 1}-rasmni ko‘rsatish`, `Показать фото ${index + 1}`, `Show photo ${index + 1}`)} aria-pressed={activeIndex === index}
          className={`cp-action ${`relative h-[80px] w-[125px] overflow-hidden rounded-lg border-2 transition-colors ${activeIndex === index ? "border-[var(--accent)]" : "border-[var(--line)] hover:border-[var(--line-gold)]"}`}`}
        ><Image src={image} alt="" fill sizes="(max-width: 640px) 72px, 125px" className="object-cover" /></button>)}
      </div>}
    </section>
  );
}

function TourInformation({ tour }: { tour: Tour }) {
  const lang = useLang();
  const details = [
    { label: txt(lang, "Davomiyligi", "Длительность", "Duration"), value: tour.duration, icon: CalendarDays },
    { label: txt(lang, "Yo‘nalish", "Направление", "Destination"), value: tour.country, icon: MapPin },
    { label: txt(lang, "Tur turi", "Тип тура", "Tour type"), value: tour.category, icon: Tag },
  ];

  return <section className="tour-overview-facts mt-6" aria-labelledby="about-tour">
    <h2 id="about-tour" className="flex items-center gap-3 text-[25px] font-semibold"><Info size={24} className="text-[var(--accent)]" /> {txt(lang, "Sayohat haqida", "О поездке", "About the trip")}</h2>
    <p className="mt-3 max-w-[880px] text-[18px] leading-7 text-[var(--secondary)]">{tour.description}</p>
    <div className="tour-info-facts mt-5 grid grid-cols-3 gap-3">{details.map(({ label, value, icon: Icon }) =>
      <div key={label} className="cp-inset flex min-h-[92px] items-center gap-4 rounded-lg border border-[var(--line)] bg-[var(--surface-detail)] px-5">
        <Icon size={28} className="shrink-0 text-[var(--accent)]" />
        <div><p className="text-[14px] text-[var(--muted)]">{label}</p><p className="mt-1 text-[17px] font-semibold">{value}</p></div>
      </div>)}</div>
  </section>;
}

function TourBookingCard({ tour }: { tour: Tour }) {
  const lang = useLang();
  return <aside aria-label={txt(lang, "Tur narxi va bron qilish", "Цена тура и бронирование", "Tour price and booking")} data-available={tour.available !== false} className="cp-panel cp-tour-summary h-fit rounded-xl border border-[var(--line-gold)] bg-[var(--surface-highlight)] p-6 shadow-xl shadow-black/5">
    <div className="tour-summary-price flex items-end gap-2 border-b border-[var(--line)] pb-5">
      <strong className="text-[39px] leading-none text-[var(--accent)]">${tour.price.toLocaleString("en-US")}</strong>
      <span className="pb-1 text-[16px] text-[var(--secondary)]">{txt(lang, "/ kishi", "/ чел.", "/ person")}</span>
    </div>
    <dl className="text-[16px]">
      <div className="flex items-center justify-between gap-5 border-b border-[var(--line-soft)] py-4"><dt className="text-[var(--muted)]">{txt(lang, "Davomiyligi", "Длительность", "Duration")}</dt><dd className="font-medium">{tour.duration}</dd></div>
      <div className="flex items-center justify-between gap-5 border-b border-[var(--line-soft)] py-4"><dt className="text-[var(--muted)]">{txt(lang, "Yo‘nalish", "Направление", "Destination")}</dt><dd className="text-right font-medium">{tour.name}, {tour.country}</dd></div>
      <div className="flex items-center justify-between gap-5 py-4"><dt className="text-[var(--muted)]">{txt(lang, "Tur turi", "Тип тура", "Tour type")}</dt><dd className="font-medium">{tour.category}</dd></div>
    </dl>
    {tour.available === false ? <p className="mt-3 text-center">{txt(lang, "Vaqtincha mavjud emas", "Временно недоступно", "Temporarily unavailable")}</p> : <Link href={`/booking?tour=${encodeURIComponent(tour.slug)}`} className="tour-summary-book gold-button mt-3 flex h-[50px] w-full items-center justify-center gap-3 rounded-lg font-semibold text-black">{txt(lang, "Bron qilish", "Забронировать", "Book")} <ArrowRight size={19} /></Link>}
    <p className="tour-summary-notice mt-4 text-center text-[14px] leading-5 text-[var(--muted)]">{txt(lang, "Luxury Trip bron so‘rovini ko‘rib chiqadi.", "Luxury Trip рассмотрит заявку.", "Luxury Trip will review the request.")}</p>
  </aside>;
}

export default function TourDetail({ tour: source }: { tour: Tour }) {
  const lang = useLang();
  const tour = localizeTour(source, lang);
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const tabLabel = (id: Tab) => txt(lang,
    id === "overview" ? "Umumiy ma’lumot" : id === "gallery" ? "Galereya" : "Narxlar",
    id === "overview" ? "Общие сведения" : id === "gallery" ? "Галерея" : "Цены",
    id === "overview" ? "Overview" : id === "gallery" ? "Gallery" : "Prices",
  );

  return <CustomerShell section="tour-detail">
    <main className="cp-main pb-16">
      <section className="cp-hero relative h-[288px] overflow-hidden border-b border-[var(--line-gold)] text-white">
        <Image src={tourImage(tour)} alt={txt(lang, `${tour.name} manzarasi`, `Вид ${tour.name}`, `${tour.name} view`)} fill priority sizes="100vw" className="object-cover object-center" />
        <div className="tour-detail-hero-shade absolute inset-0" />
        <div className="cp-hero-inner relative mx-auto h-full w-[calc(100%-100px)]">
          <div className="tour-breadcrumbs pt-6">
            <Link href="/destinations" className="inline-flex items-center gap-2 text-[16px] font-semibold text-[#1F7071] hover:underline"><ArrowLeft size={18} /> {txt(lang, "Yo‘nalishlarga qaytish", "К направлениям", "Back to destinations")}</Link>
            <span className="mx-3 text-white/65">›</span><span className="text-[16px] text-white/85">{tour.country}</span>
            <span className="mx-3 text-white/65">›</span><span className="text-[16px] text-white/85">{tour.name}</span>
          </div>
          <h1 className="mt-4 font-serif text-[65px] leading-none text-[#1F7071]">{tour.name}</h1>
          <p className="mt-3 flex items-center gap-3 text-[23px]">{tour.flag} <span>{tour.country}</span></p>
          <p className="tour-hero-location mt-5 flex items-center gap-2"><MapPin size={18} className="text-[var(--photo-accent)]" /> {tour.name}, {tour.country}</p>
          <p className="tour-hero-description mt-3 max-w-[690px] text-[18px] leading-6 text-white/90">{tour.description}</p>
          <FavoriteButton slug={tour.slug} name={tour.name} iconSize={22} className="absolute right-0 top-6 h-12 w-12" />
        </div>
      </section>
      <div className="cp-wrap mx-auto grid w-[calc(100%-100px)] grid-cols-[minmax(0,1fr)_440px] cp-detail-layout items-start gap-7 pt-6">
        <div className="min-w-0">
          <div role="tablist" aria-label={txt(lang, "Tur ma’lumotlari", "Сведения о туре", "Tour information")} className="flex gap-2 border-b border-[var(--line)] pb-3">
            {tabs.map(({ id, icon: Icon }) => <button key={id} type="button" role="tab" id={`tour-tab-${id}`}
              aria-selected={activeTab === id} aria-controls="tour-panel" onClick={() => setActiveTab(id)}
              className={`cp-action ${`flex h-[48px] items-center justify-center gap-2 rounded-lg border px-5 text-[16px] font-medium transition-colors ${activeTab === id ? "gold-button border-[var(--line-gold)] text-black" : "border-[var(--line)] bg-[var(--surface)] text-[var(--foreground)] hover:border-[var(--line-gold)]"}`}`}>
              <Icon size={18} /> {tabLabel(id)}
            </button>)}
          </div>
          <div className="pt-5" role="tabpanel" id="tour-panel" data-tab={activeTab} aria-labelledby={`tour-tab-${activeTab}`}>
            {activeTab === "overview" && <><TourGallery tour={tour} /><TourInformation tour={tour} /><PublishedReviews slug={tour.slug} /></>}
            {activeTab === "gallery" && <TourGallery tour={tour} large />}
            {activeTab === "price" && <section className="cp-panel rounded-xl border border-[var(--line)] bg-[var(--surface-detail)] p-7"><h2 className="text-[25px] font-semibold">{txt(lang, "Tur narxi", "Цена тура", "Tour price")}</h2><p className="mt-4 text-[32px] font-bold text-[var(--accent)]">${tour.price.toLocaleString("en-US")} <span className="text-[17px] font-normal text-[var(--secondary)]">{txt(lang, "/ kishi", "/ чел.", "/ person")}</span></p><p className="mt-3 text-[16px] leading-6 text-[var(--secondary)]">{txt(lang, "Tur tarkibidagi xizmatlar va mavjud sanalar haqida ma’lumot berilmagan. Afzal sanani bron qilish sahifasida kiritishingiz mumkin.", "Состав услуг и доступные даты не указаны. Предпочтительную дату можно ввести на странице бронирования.", "Included services and available dates are not listed. You can enter a preferred date on the booking page.")}</p></section>}
          </div>
        </div>
        <TourBookingCard tour={tour} />
      </div>
    </main>
  </CustomerShell>;
}

function PublishedReviews({ slug }: { slug: string }) {
  const lang = useLang();
  const { data } = useBackendResource<CustomerReview[]>("reviews/tour/" + slug);
  if (!data?.length) return null;
  return <section className="cp-panel mt-5 rounded-xl border border-[var(--line)] bg-[var(--surface-detail)] p-6">
    <h2 className="text-[25px] font-semibold">{txt(lang, "Sharhlar", "Отзывы", "Reviews")}</h2>
    <ul className="mt-4 space-y-4">{data.map((review) => <li key={review.id}>
      <p className="font-semibold">{review.authorName} · {review.rating}/5</p>
      <p className="whitespace-pre-wrap text-[var(--secondary)]">{review.text}</p>
    </li>)}</ul>
  </section>;
}
