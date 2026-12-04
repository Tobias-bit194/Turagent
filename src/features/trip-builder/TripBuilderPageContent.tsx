"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Bus, Car, Check, Ticket, Trees, MapPin, Plane, Hotel, Route, CalendarDays, Users, Wallet, Info, type LucideIcon } from "lucide-react";
import Image from "@/features/catalog/SafeImage";
import { homeImages, homeTourImages } from "@/data/home-images";
import { stayImages, activityImages } from "@/data/trip-builder-images";
import { localizeTour } from "@/i18n/content";
import { activitiesFor, departureCities } from "@/data/tripBuilder";
import AirlineLogo from "./AirlineLogo";
import { hotelOptions, transportOptions, selectedService, serviceFeatures } from "./serviceOptions";
import { useFlights, useHotels, useTransport } from "@/context/CatalogContext";
import CatalogStatus, { ResourceStatus } from "@/features/catalog/CatalogStatus";
import { phrase } from "@/i18n/content";
import { useTours } from "@/context/CatalogContext";
import { useLang } from "@/context/LanguageContext";
import { Lang, peopleCount, txt } from "@/i18n/text";
import { Copy, DemoTransport, SavedTrip } from "@/types/trip";
import { flightsForSelection, copyText, stayName, departureName } from "./presentation";
import { saveTripRequest } from "./tripRequests";
import { getSavedServerSnapshot, getSavedSnapshot, saveTripLocally, subscribeSaved } from "@/features/trip-builder/savedTrips";

function flightDuration(value: string, lang: Lang) {
  return lang === "uz" ? value : value.replace(/soat/g, lang === "ru" ? "ч" : "h").replace(/daqiqa/g, lang === "ru" ? "мин" : "min");
}

function nightsBetween(start: string, end: string) {
  if (!start || !end || end < start) return 0;
  const from = new Date(`${start}T00:00:00`);
  const to = new Date(`${end}T00:00:00`);
  return Math.max(0, Math.round((to.getTime() - from.getTime()) / 86400000));
}

function showDate(iso: string) {
  if (!iso) return "—";
  const [year, month, day] = iso.split("-");
  return `${day}.${month}.${year}`;
}

function money(value: number) {
  return `$${value.toLocaleString("en-US")}`;
}



function transportIcon(kind: DemoTransport["kind"]) {
  if (kind === "transfer") return Bus;
  if (kind === "other") return Ticket;
  if (kind === "car") return Car;
  return Car;
}

const stepIcons = [MapPin, Plane, Hotel, Car, Trees, Route];

export default function TripBuilderPageContent({ initialTrip }: { initialTrip?: SavedTrip } = {}) {
  const activeTrip = useRef(initialTrip ? { id: initialTrip.id, createdAt: initialTrip.createdAt } : null);
  const { getTour, tours, loading: toursLoading, error: toursError } = useTours();
  const flightResource = useFlights();
  const hotelsResource = useHotels();
  const transportResource = useTransport();
  const lang = useLang();
  const saved = useSyncExternalStore(subscribeSaved, getSavedSnapshot, getSavedServerSnapshot);
  const [step, setStep] = useState(initialTrip ? 5 : 0);
  const previousStep = useRef(step);
  const stepRef = useRef<HTMLElement>(null);
  const [maxStep, setMaxStep] = useState(initialTrip ? 5 : 0);
  const [destinationSlug, setDestinationSlug] = useState(initialTrip?.destinationSlug ?? "");
  const [departureId, setDepartureId] = useState(initialTrip?.departureId ?? "tashkent");
  const [departDate, setDepartDate] = useState(initialTrip?.departDate ?? "");
  const [returnDate, setReturnDate] = useState(initialTrip?.returnDate ?? "");
  const [travelers, setTravelers] = useState(initialTrip?.travelers ?? 2);
  const [flightId, setFlightId] = useState<string | null>(initialTrip?.flightId ?? null);
  const [stayId, setStayId] = useState<string | null>(initialTrip?.stayId ?? null);
  const [transportId, setTransportId] = useState<string | null>(initialTrip?.transportId ?? null);
  const [activityIds, setActivityIds] = useState<string[]>(initialTrip?.activityIds ?? []);
  const [budget, setBudget] = useState(initialTrip?.budget ?? "");
  const [error, setError] = useState<Copy | null>(null);
  const [notice, setNotice] = useState<Copy | null>(null);

  useEffect(() => {
    const stepChanged = previousStep.current !== step;
    previousStep.current = step;
    if ((!stepChanged && !error) || !window.matchMedia("(max-width: 1050px)").matches) return;
    stepRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
    stepRef.current?.focus({ preventScroll: true });
  }, [step, error]);

  const tour = destinationSlug ? getTour(destinationSlug) : undefined;
  const departure = departureCities.find((city) => city.id === departureId);
  const nights = nightsBetween(departDate, returnDate);
  const flights = flightsForSelection(flightResource.data, destinationSlug, departureId);
  const stays = destinationSlug ? hotelOptions(hotelsResource.data, destinationSlug) : [];
  const rides = destinationSlug ? transportOptions(transportResource.data, destinationSlug) : [];
  const places = destinationSlug ? activitiesFor(destinationSlug) : [];
  const flight = flights.find((item) => item.id === flightId && item.available) ?? null;
  const stay = selectedService(stays, stayId);
  const ride = selectedService(rides, transportId);
  const chosenPlaces = places.filter((item) => activityIds.includes(item.id));

  const flightTotal = flight ? flight.price * travelers : 0;
  const stayTotal = stay ? stay.pricePerNight * nights * (stay.kind === "hostel" ? travelers : 1) : 0;
  const rideTotal = ride ? ride.price * (ride.perDay ? nights : 1) : 0;
  const placesTotal = chosenPlaces.reduce((sum, item) => sum + item.pricePerPerson * travelers, 0);
  const total = flightTotal + stayTotal + rideTotal + placesTotal;
  const budgetValue = Number(budget);
  const hasBudget = budget.trim() !== "" && Number.isFinite(budgetValue) && budgetValue > 0;

  const view = tour ? localizeTour(tour, lang) : undefined;
  const serviceCopy = (copy: Copy) => copyText(copy, lang, tour);

  const steps = [
    txt(lang, "Yo‘nalish", "Направление", "Destination"),
    txt(lang, "Parvoz", "Перелёт", "Flight"),
    txt(lang, "Turar joy", "Жильё", "Stay"),
    txt(lang, "Transport", "Транспорт", "Transport"),
    txt(lang, "Joylar", "Места", "Places"),
    txt(lang, "Yakun", "Итог", "Summary"),
  ];

  function go(next: number) {
    setStep(next);
    setMaxStep((value) => Math.max(value, next));
    setError(null);
    setNotice(null);
  }

  function chooseDestination(slug: string) {
    if (slug === destinationSlug) return;
    setDestinationSlug(slug);
    setFlightId(null);
    setStayId(null);
    setTransportId(null);
    setActivityIds([]);
    setError(null);
  }

  function changeDepart(value: string) {
    setDepartDate(value);
    if (returnDate && value && returnDate < value) setReturnDate("");
    setError(null);
  }

  function datesReady() {
    if (!tour) {
      setError(["Yo‘nalishni tanlang.", "Выберите направление.", "Choose a destination."]);
      return false;
    }
    if (!departure) {
      setError(["Jo‘nash shahrini tanlang.", "Выберите город вылета.", "Choose a departure city."]);
      return false;
    }
    if (!departDate || !returnDate) {
      setError(["Jo‘nash va qaytish sanalarini tanlang.", "Выберите даты вылета и возвращения.", "Choose the departure and return dates."]);
      return false;
    }
    if (returnDate < departDate) {
      setError(["Qaytish sanasi jo‘nashdan oldin bo‘lishi mumkin emas.", "Дата возвращения не может быть раньше вылета.", "The return date cannot be before departure."]);
      return false;
    }
    return true;
  }

  function goNext() {
    if (step === 0 && !datesReady()) return;
    if (step === 1 && !flight) {
      setError(["Parvozni tanlang.", "Выберите перелёт.", "Choose a flight."]);
      return;
    }
    go(Math.min(step + 1, 5));
  }

  function togglePlace(id: string) {
    setActivityIds((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  }

  function makeRecord(): SavedTrip | null {
    if (!tour || !flight) return null;
    const now = new Date().toISOString();
    return {
      id: activeTrip.current?.id ?? crypto.randomUUID(),
      createdAt: activeTrip.current?.createdAt ?? now, updatedAt: now,
      destinationSlug, departureId, departDate, returnDate, travelers,
      flightId: flight.id, stayId: stay?.id ?? null, transportId: ride?.id ?? null,
      activityIds: chosenPlaces.map((item) => item.id), budget,
      snapshot: { tour, flight, stay, transport: ride, activities: chosenPlaces,
        costs: { flight: flightTotal, stay: stayTotal, transport: rideTotal, activities: placesTotal, total } },
    };
  }

  function servicesReady() {
    if (stayId && (hotelsResource.loading || !stay)) {
      setNotice(null); setError(["Turar joy ma’lumotlarini tekshiring yoki boshqa variantni tanlang.", "Проверьте данные жилья или выберите другой вариант.", "Check the stay data or select another option."]); return false;
    }
    if (transportId && (transportResource.loading || !ride)) {
      setNotice(null); setError(["Transport ma’lumotlarini tekshiring yoki boshqa variantni tanlang.", "Проверьте данные транспорта или выберите другой вариант.", "Check transport data or select another option."]); return false;
    }
    return true;
  }

  function saveTrip() {
    if (!datesReady() || !servicesReady()) return;
    const record = makeRecord();
    if (!record) { setError(["Mavjud parvozni tanlang.", "Выберите доступный рейс.", "Choose an available flight."]); return; }
    if (!saveTripLocally(record)) {
      setNotice(null);
      setError(["Brauzerda saqlab bo‘lmadi. Xotira va ruxsatlarni tekshiring.", "Не удалось сохранить. Проверьте место и разрешения хранилища браузера.", "Could not save. Check browser storage space and permissions."]); return;
    }
    activeTrip.current = { id: record.id, createdAt: record.createdAt };
    setError(null);
    setNotice(["Sayohat shu brauzerda saqlandi. Uni profilingizdagi Mening sayohatlarim bo‘limidan oching.", "Путешествие сохранено в этом браузере. Оно доступно в профиле, в разделе «Мои путешествия».", "Trip saved in this browser. Find it under My trips in your profile."]);
  }

  function sendRequest() {
    if (!datesReady() || !servicesReady()) return;
    const trip = makeRecord();
    if (!trip || !tour || !flight) { setError(["Mavjud parvozni tanlang.", "Выберите доступный рейс.", "Choose an available flight."]); return; }
    const result = saveTripRequest({
      id: crypto.randomUUID(), createdAt: new Date().toISOString(),
      destination: tour.name + ", " + tour.country, departDate, returnDate, travelers,
      flight: flight.airline, stay: stay?.name ?? "", transport: ride ? txt("uz", ...ride.name) : "",
      activities: chosenPlaces.map((item) => txt("uz", ...item.name)).join(", "), total, status: "pending", trip,
    });
    setNotice(null);
    if (result === "error") { setError(["So‘rovni saqlab bo‘lmadi. Brauzer xotirasini tekshiring.", "Не удалось сохранить заявку. Проверьте хранилище браузера.", "Could not save the request. Check browser storage."]); return; }
    setError(null);
    setNotice(result === "duplicate"
      ? ["Bu sayohat uchun so‘rov allaqachon saqlangan. Uni Bronlar sahifasida ko‘ring.", "Заявка на этот маршрут уже сохранена. Она доступна в разделе бронирований.", "A request for this trip is already saved. View it in My bookings."]
      : ["So‘rov shu brauzerda saqlandi va Bronlar sahifasiga qo‘shildi. Adminga yuborilmadi.", "Заявка сохранена в этом браузере и добавлена в бронирования. Администратору она не отправлена.", "Request saved in this browser and added to My bookings. It was not sent to an administrator."]);
  }


  return (
    <main className="tb-main">
      <section className="tb-hero">
        <Image src={homeImages.hero} alt="" fill priority sizes="100vw" />
        <div className="tb-hero-shade" aria-hidden="true" />
        <div className="tb-hero-content">
          <p className="tb-eyebrow">LUXURY TRIP</p>
          <h1 className="tb-title">{txt(lang, "O‘z sayohatingizni yarating", "Создайте своё путешествие", "Create your own trip")}</h1>
          <p className="tb-demo-note"><Info size={19} aria-hidden="true" /><span>
            {txt(
              lang,
              "Narxlar taxminiy namuna. Haqiqiy aviakompaniya, mehmonxona, bron va to‘lov ulanmagan. Soliq, komissiya va chegirma qo‘shilmaydi.",
              "Цены ориентировочные и демонстрационные. Реальные авиакомпании, отели, бронирование и оплата не подключены. Налоги, комиссии и скидки не добавляются.",
              "Prices are indicative samples. Real airlines, hotels, booking, and payment are not connected. Taxes, fees, and discounts are not added.",
            )}
          </span></p>
        </div>
      </section>
      <div className="tb-container">
        <ol className="tb-stepper">
          {steps.map((label, index) => {
            const open = index <= maxStep;
            const active = index === step;
            const Icon = stepIcons[index];
            return (
              <li key={label}>
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => open && go(index)}
                  className="tb-step-button"
                  aria-current={active ? "step" : undefined}
                  data-state={active ? "active" : index < maxStep ? "complete" : open ? "available" : "locked"}
                >
                  <span className="tb-step-icon">{index < maxStep && !active ? <Check size={20} /> : <Icon size={20} />}</span>
                  <span className="tb-step-label"><span>{index + 1}.</span> {label}</span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="tb-layout">
          <section ref={stepRef} tabIndex={-1} className="trip-step tb-step-content" key={step}>
            {error ? <p className="tb-error" role="alert">{txt(lang, ...error)}</p> : null}
            {notice ? <p className="tb-notice" role="status">{txt(lang, ...notice)}</p> : null}
            {step > 0 && <CatalogStatus />}

            {step === 0 ? (
              <div>
                <h2 className="text-[24px] font-semibold">{txt(lang, "Yo‘nalish va sanalar", "Направление и даты", "Destination and dates")}</h2>
                <div className="tb-fields">
                  <label className="text-[14px] text-[var(--muted)]">
                    <MapPin size={16} />{txt(lang, "Jo‘nash shahri", "Город вылета", "Departure city")}
                    <select value={departureId} onChange={(event) => { setDepartureId(event.target.value); setFlightId(null); }} className="mt-1 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]">
                      {departureCities.map((city) => <option key={city.id} value={city.id}>{phrase(lang, city.name)}</option>)}
                    </select>
                  </label>
                  <label className="text-[14px] text-[var(--muted)]">
                    <CalendarDays size={16} />{txt(lang, "Jo‘nash sanasi", "Дата вылета", "Departure date")}
                    <input type="date" value={departDate} onChange={(event) => changeDepart(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]" />
                  </label>
                  <label className="text-[14px] text-[var(--muted)]">
                    <CalendarDays size={16} />{txt(lang, "Qaytish sanasi", "Дата возвращения", "Return date")}
                    <input type="date" value={returnDate} min={departDate || undefined} onChange={(event) => { setReturnDate(event.target.value); setError(null); }} className="mt-1 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]" />
                  </label>
                  <div className="text-[14px] text-[var(--muted)]">
                    <Users size={16} />{txt(lang, "Sayohatchilar", "Путешественники", "Travelers")}
                    <div className="tb-travelers">
                      <button type="button" aria-label={txt(lang, "Sayohatchilarni kamaytirish", "Меньше путешественников", "Fewer travelers")} disabled={travelers === 1} onClick={() => setTravelers((value) => Math.max(1, value - 1))} className="h-7 w-7 rounded-md border border-[var(--line)]">−</button>
                      <span>{travelers}</span>
                      <button type="button" aria-label={txt(lang, "Sayohatchilarni ko‘paytirish", "Больше путешественников", "More travelers")} disabled={travelers === 12} onClick={() => setTravelers((value) => Math.min(12, value + 1))} className="h-7 w-7 rounded-md border border-[var(--line)]">+</button>
                    </div>
                  </div>
                </div>
                <p className="tb-duration">
                  {txt(lang, "Davomiylik", "Длительность", "Duration")}: {nights} {txt(lang, "tun", "ночей", "nights")}
                  {nights === 0 && departDate && returnDate ? ` — ${txt(lang, "turar joy va ijara 0 kun hisoblanadi", "жильё и аренда считаются как 0 дней", "the stay and rental count as 0 days")}` : ""}
                </p>
                <CatalogStatus />
                <div className="tb-choice-grid">
                  {tours.map((item) => {
                    const selected = item.slug === destinationSlug;
                    const view = localizeTour(item, lang);
                    const photo = homeTourImages[item.slug];
                    return (
                      <button key={item.slug} type="button" onClick={() => chooseDestination(item.slug)} aria-pressed={selected} className="trip-card tb-choice" data-kind="destination"><span className="tb-choice-check" aria-hidden="true"><Check size={16} /></span>
                        <div className="tb-choice-photo"><Image src={photo?.src || item.image} alt="" fill sizes="25vw" style={{ objectPosition: photo?.position || "center" }} /></div>
                        <div className="tb-choice-info">
                          <p className="text-[18px] font-semibold">{item.flag} {view.name}</p>
                          <p className="mt-1 text-[14px] text-[var(--muted)]">{view.country}</p>
                          <p className="mt-2 line-clamp-2 text-[15px] text-[var(--secondary)]">{view.description}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

              </div>
            ) : null}

            {step === 1 && tour && departure ? (
              <div>
                <h2 className="text-[24px] font-semibold">{txt(lang, "Parvoz", "Перелёт", "Flight")}</h2>
                <p className="mt-2 text-[15px] text-[var(--muted)]">{txt(lang, "Namuna reyslar. Narx bir kishi uchun. Qaytish reysi va tanlangan sanaga jadval tasdiqlanmagan.", "Демонстрационные рейсы. Цена за человека. Обратный рейс и расписание на выбранную дату не подтверждены.", "Demo flights. Price per person. Return flight and schedule for the selected date are not confirmed.")}</p>
                <ResourceStatus {...flightResource} layout="flight" count={1} empty={false} />
                {!flightResource.loading && !flightResource.error && !flights.length && <p>{txt(lang, "Tanlangan shahar va yo‘nalish uchun reys yo‘q.", "Нет рейсов из выбранного города по этому направлению.", "No flights from the selected city to this destination.")}</p>}
                <div className="tb-flight-list">
                  {flights.map((item) => {
                    const selected = item.id === flightId;
                    return (
                      <button key={item.id} type="button" disabled={!item.available} onClick={() => item.available && setFlightId(item.id)} aria-pressed={selected} className="trip-card tb-choice" data-kind="flight"><span className="tb-choice-check" aria-hidden="true"><Check size={16} /></span>
                        <div className="tb-flight-header"><span><AirlineLogo src={item.airlineLogo} />{item.airline}</span><span>{phrase(lang, item.flightClass)}</span></div>
                        <div className="tb-flight-route">
                          <div><strong>{item.departureTime}</strong><span>{phrase(lang, item.departureCity)} · {item.departureAirport}</span></div>
                          <div className="tb-flight-path"><span>{flightDuration(item.duration, lang)}</span><div><Plane size={17} /></div><span>{item.stops === 0 ? txt(lang, "To‘g‘ridan-to‘g‘ri", "Прямой", "Direct") : txt(lang, `${item.stops} peresadka`, `Пересадок: ${item.stops}`, `${item.stops} stops`)}</span></div>
                          <div><strong>{item.arrivalTime}</strong><span>{phrase(lang, item.arrivalCity)} · {item.arrivalAirport}</span></div>
                          <div className="tb-flight-price"><strong>{money(item.price)}</strong><span>{txt(lang, "kishi", "человек", "person")}</span></div>
                        </div>
                        <div className="tb-flight-dates"><span>{item.flightNumber} · {txt(lang, "Bagaj", "Багаж", "Baggage")}: {(lang === "ru" ? item.baggage.replace(/kg/g, "кг") : item.baggage) || "—"}</span><span>{item.available ? txt(lang, "Demo: mavjud", "Демо: доступен", "Demo: available") : txt(lang, "Demo: mavjud emas", "Демо: недоступен", "Demo: unavailable")}</span></div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {step === 2 && tour ? (
              <div>
                <h2 className="text-[24px] font-semibold">{txt(lang, "Turar joy", "Жильё", "Stay")}</h2>
                <p className="mt-2 text-[15px] text-[var(--muted)]">{txt(lang, "Faqat tanlangan shahar variantlari. Mehmonxona — xona uchun, xostel — kishi uchun.", "Только варианты выбранного города. Отель — за номер, хостел — за человека.", "Only options for the chosen city. A hotel is priced per room, a hostel per person.")}</p>
                <ResourceStatus {...hotelsResource} count={2} />
                <div className="tb-choice-grid">
                  {!hotelsResource.loading && !hotelsResource.error && stays.length === 0 && <p>{txt(lang, "Bu yo‘nalishda turar joy yo‘q.", "Для направления пока нет жилья.", "No stays for this destination yet.")}</p>}
                  {!hotelsResource.loading && stays.map((item) => {
                    const selected = item.id === stay?.id;
                    const itemTotal = item.pricePerNight * nights * (item.kind === "hostel" ? travelers : 1);
                    return (
                      <button key={item.id} type="button" disabled={item.available === false} onClick={() => item.available !== false && setStayId(item.id)} aria-pressed={selected} className="trip-card tb-choice" data-kind="stay"><span className="tb-choice-check" aria-hidden="true"><Check size={16} /></span>
                        <div className="tb-choice-photo"><Image src={item.source === "api" ? item.image : stayImages[item.kind]} alt="" fill sizes="35vw" /><span className="tb-image-note">{txt(lang, "Namuna tasviri", "Пример изображения", "Illustrative image")}</span></div>
                        <div className="tb-choice-info">
                          <p className="text-[18px] font-semibold">{stayName(item, lang, tour)}</p>
                          <p className="text-[13px] text-[var(--muted)]">{item.source === "api" ? txt(lang, "Namuna katalogi", "Демонстрационный каталог", "Demo catalog") : txt(lang, "Mahalliy demo qo‘shimcha", "Локальное демодополнение", "Local demo supplement")}{item.available === false ? ` · ${txt(lang, "Mavjud emas", "Недоступно", "Unavailable")}` : ""}</p>
                          {(item.rating !== undefined || item.stars !== undefined || item.capacity !== undefined) && <p className="text-[13px] text-[var(--muted)]">{item.rating !== undefined && `${txt(lang, "Reyting", "Рейтинг", "Rating")}: ${item.rating} `}{item.stars !== undefined && `${item.stars} ★ `}{item.capacity !== undefined && `${txt(lang, "Sig‘im", "Вместимость", "Capacity")}: ${item.capacity}`}</p>}
                          <p className="mt-1 text-[14px] text-[var(--accent)]">{item.kind === "hotel" ? txt(lang, "Mehmonxona", "Отель", "Hotel") : txt(lang, "Xostel", "Хостел", "Hostel")} · {serviceCopy(item.area)}</p>
                          <p className="mt-2 text-[15px] text-[var(--secondary)]">{serviceCopy(item.description)}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {[...item.amenities, ...(item.localSupplement?.amenities ?? [])].map((amenity) => (
                              <span key={amenity} className="rounded-full border border-[var(--line)] px-2 py-1 text-[13px]">{item.localSupplement?.amenities.includes(amenity) ? `${txt(lang, "Mahalliy demo", "Локальное демо", "Local demo")}: ` : ""}{txt(lang, ...(serviceFeatures[amenity] ?? [amenity, amenity, amenity]))}</span>
                            ))}
                          </div>
                          <p className="mt-3 text-[16px] font-semibold">{money(item.pricePerNight)} / {txt(lang, "tun", "ночь", "night")}</p>
                          <p className="text-[14px] text-[var(--muted)]">{txt(lang, "Jami", "Итого", "Total")} {money(itemTotal)} · {nights} {txt(lang, "tun", "ночей", "nights")}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {step === 3 && tour ? (
              <div>
                <h2 className="text-[24px] font-semibold">{txt(lang, "Transport", "Транспорт", "Transport")}</h2>
                <p className="mt-2 text-[15px] text-[var(--muted)]">{txt(lang, "Bu bosqichni o‘tkazib yuborish mumkin.", "Этот шаг можно пропустить.", "This step can be skipped.")}</p>
                <ResourceStatus {...transportResource} count={2} />
                <div className="tb-choice-grid">
                  {!transportResource.loading && !transportResource.error && rides.length === 0 && <p>{txt(lang, "Transport hali mavjud emas.", "Транспорт пока отсутствует.", "No transport available yet.")}</p>}
                  {!transportResource.loading && rides.map((item) => {
                    const selected = item.id === ride?.id;
                    const Icon = transportIcon(item.kind);
                    const itemTotal = item.price * (item.perDay ? nights : 1);
                    return (
                      <button key={item.id} type="button" disabled={item.available === false} onClick={() => item.available !== false && setTransportId(item.id)} aria-pressed={selected} className="trip-card tb-choice" data-kind="transport"><span className="tb-choice-check" aria-hidden="true"><Check size={16} /></span>
                        <Icon className="text-[var(--accent)]" size={22} />
                        <p className="mt-3 text-[18px] font-semibold">{serviceCopy(item.name)}</p>
                        <p className="text-[13px] text-[var(--muted)]">{item.source === "api" ? txt(lang, "Namuna katalogi", "Демонстрационный каталог", "Demo catalog") : txt(lang, "Mahalliy demo qo‘shimcha", "Локальное демодополнение", "Local demo supplement")}{item.available === false ? ` · ${txt(lang, "Mavjud emas", "Недоступно", "Unavailable")}` : ""}</p>
                        {(item.vehicle || item.capacity !== undefined || item.luggage !== undefined) && <p className="text-[13px] text-[var(--muted)]">{item.vehicle && serviceCopy(item.vehicle)}{item.capacity !== undefined && ` · ${txt(lang, "Sig‘im", "Вместимость", "Capacity")}: ${item.capacity}`}{item.luggage !== undefined && ` · ${txt(lang, "Bagaj", "Багаж", "Luggage")}: ${item.luggage}`}</p>}
                        {!!item.features?.length && <div className="mt-2 flex flex-wrap gap-2">{item.features.map((feature) => <span key={feature} className="text-[13px] text-[var(--muted)]">{txt(lang, ...(serviceFeatures[feature] ?? [feature, feature, feature]))}</span>)}</div>}
                        <p className="mt-2 text-[15px] text-[var(--secondary)]">{serviceCopy(item.description)}</p>
                        <p className="mt-3 text-[16px] font-semibold">{money(item.price)}{item.perDay ? ` / ${txt(lang, "kun", "день", "day")}` : ` / ${txt(lang, "bir marta", "разово", "one-off")}`}</p>
                        <p className="text-[14px] text-[var(--muted)]">{txt(lang, "Jami", "Итого", "Total")} {money(itemTotal)}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {step === 4 && tour ? (
              <div>
                <h2 className="text-[24px] font-semibold">{txt(lang, "Diqqatga sazovor joylar", "Достопримечательности", "Places")}</h2>
                <p className="mt-2 text-[15px] text-[var(--muted)]">{txt(lang, "Bir nechtasini tanlash mumkin. Narx bir kishiga ko‘payadi.", "Можно выбрать несколько. Цена умножается на число людей.", "You can choose several. The price is multiplied by the number of people.")}</p>
                <div className="tb-choice-grid">
                  {places.length === 0 && <p>{txt(lang, "Joylar hali mavjud emas.", "Мест пока нет.", "No activities available yet.")}</p>}
                  {places.map((item) => {
                    const selected = activityIds.includes(item.id);
                    return (
                      <button key={item.id} type="button" onClick={() => togglePlace(item.id)} aria-pressed={selected} className="trip-card tb-choice" data-kind="activity"><span className="tb-choice-check" aria-hidden="true"><Check size={16} /></span>
                        <div className="tb-choice-photo"><Image src={activityImages[item.kind] || homeImages.hero} alt="" fill sizes="35vw" /><span className="tb-image-note">{txt(lang, "Namuna tasviri", "Пример изображения", "Illustrative image")}</span></div>
                        <div className="tb-choice-info">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-[18px] font-semibold">{serviceCopy(item.name)}</p>
                            <Trees size={16} className="shrink-0 text-[var(--accent)]" />
                          </div>
                          <p className="mt-2 text-[15px] text-[var(--secondary)]">{serviceCopy(item.description)}</p>
                          <p className="mt-2 text-[14px] text-[var(--muted)]">{serviceCopy(item.duration)}</p>
                          <p className="mt-2 text-[16px] font-semibold">{item.pricePerPerson === 0 ? txt(lang, "Bepul", "Бесплатно", "Free") : `${money(item.pricePerPerson)} / ${txt(lang, "kishi", "человек", "person")}`}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {step === 5 && tour && departure ? (
              <div>
                <div className="tb-summary-cover"><Image src={homeTourImages[tour.slug]?.src || tour.image} alt="" fill sizes="60vw" /><span>{tour.flag} {localizeTour(tour, lang).name}</span></div>
                <ResourceStatus {...flightResource} layout="flight" count={1} />
                {!!stayId && (hotelsResource.loading || hotelsResource.error) && <div><p>{txt(lang, "Turar joy", "Жильё", "Stay")}</p><ResourceStatus {...hotelsResource} count={1} /></div>}
                {!!transportId && (transportResource.loading || transportResource.error) && <div><p>{txt(lang, "Transport", "Транспорт", "Transport")}</p><ResourceStatus {...transportResource} count={1} /></div>}
                {!!stayId && !hotelsResource.loading && !stay && <p role="alert" className="tb-error">{txt(lang, "Turar joy mavjud emas. Boshqa variantni tanlang yoki bu xizmatni o‘tkazib yuboring.", "Жильё недоступно. Выберите другой вариант или пропустите услугу.", "The stay is unavailable. Select another option or skip this service.")}</p>}
                {!!transportId && !transportResource.loading && !ride && <p role="alert" className="tb-error">{txt(lang, "Transport mavjud emas. Boshqa variantni tanlang yoki bu xizmatni o‘tkazib yuboring.", "Транспорт недоступен. Выберите другой вариант или пропустите услугу.", "Transport is unavailable. Select another option or skip this service.")}</p>}
                {!flightResource.loading && !flightResource.error && !flight && <p role="alert" className="tb-error">{txt(lang, "Saqlangan parvoz mavjud emas. Parvoz bosqichida yangi variantni tanlang.", "Сохранённый рейс недоступен. Выберите другой на этапе перелёта.", "The saved flight is unavailable. Choose another in the flight step.")}</p>}
                <h2 className="text-[24px] font-semibold">{txt(lang, "Sayohat yakuni", "Итог путешествия", "Trip summary")}</h2>
                <div className="tb-itinerary">
                  <SummaryRow icon={MapPin} label={txt(lang, "Yo‘nalish", "Направление", "Destination")} value={`${departureName(departureId, lang)} → ${view?.name}, ${view?.country}`} onEdit={() => go(0)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                  <SummaryRow icon={CalendarDays} label={txt(lang, "Sanalar", "Даты", "Dates")} value={`${showDate(departDate)} — ${showDate(returnDate)} · ${nights} ${txt(lang, "tun", "ночей", "nights")}`} onEdit={() => go(0)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                  <SummaryRow icon={Users} label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, travelers)} onEdit={() => go(0)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                  <SummaryRow icon={Plane} label={txt(lang, "Parvoz", "Перелёт", "Flight")} value={flight ? `${flight.airline} · ${money(flightTotal)}` : txt(lang, "Tanlanmagan", "Не выбрано", "Not selected")} onEdit={() => go(1)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                  <SummaryRow icon={Hotel} label={txt(lang, "Turar joy", "Жильё", "Stay")} value={stay ? `${stayName(stay, lang, tour)} · ${money(stayTotal)}${stay.source === "local" ? ` · ${txt(lang, "Mahalliy demo", "Локальное демо", "Local demo")}` : ""}` : txt(lang, "Tanlanmagan", "Не выбрано", "Not selected")} onEdit={() => go(2)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                  <SummaryRow icon={Car} label={txt(lang, "Transport", "Транспорт", "Transport")} value={ride ? `${serviceCopy(ride.name)} · ${money(rideTotal)}${ride.source === "local" ? ` · ${txt(lang, "Mahalliy demo", "Локальное демо", "Local demo")}` : ""}` : txt(lang, "Kerak emas", "Не нужен", "Not needed")} onEdit={() => go(3)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                  <SummaryRow icon={Trees} label={txt(lang, "Joylar", "Места", "Places")} value={chosenPlaces.length ? chosenPlaces.map((item) => serviceCopy(item.name)).join(", ") : txt(lang, "Tanlanmagan", "Не выбрано", "Not selected")} onEdit={() => go(4)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                  <p className="border-t border-[var(--line)] pt-3 text-[20px] font-semibold">{txt(lang, "Taxminiy jami", "Ориентировочно", "Indicative total")}: {money(total)}</p>
                </div>
                <p className="mt-3 text-[14px] text-[var(--muted)]">{txt(lang, "Faqat shu brauzerda saqlanadi. Bron, to‘lov yoki adminga haqiqiy yuborish bajarilmaydi.", "Сохранение выполняется только в этом браузере. Реальная бронь, оплата и отправка администратору не выполняются.", "Stored only in this browser. No real booking, payment or delivery to an administrator.")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" onClick={saveTrip} disabled={!flight || toursLoading || toursError || flightResource.loading || flightResource.error || !!stayId && (!stay || hotelsResource.loading) || !!transportId && (!ride || transportResource.loading)} className="gold-button rounded-lg px-5 py-3 text-[16px] font-semibold">{txt(lang, "Sayohatni saqlash", "Сохранить путешествие", "Save trip")}</button>
                  <button type="button" onClick={sendRequest} disabled={!flight || toursLoading || toursError || flightResource.loading || flightResource.error || !!stayId && (!stay || hotelsResource.loading) || !!transportId && (!ride || transportResource.loading)} className="tb-secondary">{txt(lang, "Adminga so‘rov yuborish", "Отправить запрос администратору", "Send request to admin")}</button>
                </div>
                {saved.length > 0 ? (
                  <div className="mt-6">
                    <h3 className="text-[18px] font-semibold">{txt(lang, "Shu brauzerdagi sayohatlar", "Поездки в этом браузере", "Trips in this browser")}</h3>
                    <ul className="mt-3 grid gap-2">
                      {saved.map((item) => {
                        const savedTour = getTour(item.destinationSlug);
                        return (
                          <li key={item.id}>
                            <Link href={`/trip-builder?trip=${encodeURIComponent(item.id)}`} className="tb-saved-trip">
                              <span>{item.id} · {savedTour ? localizeTour(savedTour, lang).name : item.destinationSlug} · {showDate(item.departDate)}</span>
                              <span className="text-[var(--accent)]">{txt(lang, "Ochish", "Открыть", "Open")}</span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

            {step > 0 && !tour && !toursLoading && !toursError && tours.length > 0 ? (
              <p className="text-[16px]">{txt(lang, "Avval yo‘nalishni tanlang.", "Сначала выберите направление.", "Choose a destination first.")}</p>
            ) : null}

            <div className="tb-navigation">
              {step > 0 ? (
                <button type="button" onClick={() => go(step - 1)} className="tb-secondary">{txt(lang, "Orqaga", "Назад", "Back")}</button>
              ) : null}
              {step < 5 ? (
                <button type="button" onClick={goNext} className="gold-button rounded-lg px-5 py-3 text-[16px] font-semibold">{txt(lang, "Keyingi", "Далее", "Next")}</button>
              ) : null}
              {step === 2 ? (
                <button type="button" onClick={() => { setStayId(null); go(3); }} className="tb-secondary">{txt(lang, "Turar joysiz davom etish", "Продолжить без жилья", "Continue without a stay")}</button>
              ) : null}
              {step === 3 ? (
                <button type="button" onClick={() => { setTransportId(null); go(4); }} className="tb-secondary">{txt(lang, "O‘tkazib yuborish", "Пропустить", "Skip")}</button>
              ) : null}
              {step === 4 ? (
                <button type="button" onClick={() => { setActivityIds([]); go(5); }} className="tb-secondary">{txt(lang, "Joysiz davom etish", "Продолжить без мест", "Continue without places")}</button>
              ) : null}
            </div>
          </section>

          <aside className="tb-estimate">
            <h2 className="text-[20px] font-semibold">{txt(lang, "Sayohat hisobingiz", "Смета путешествия", "Trip estimate")}</h2>
            <dl className="mt-4 grid gap-3 text-[15px]">
              <EstimateRow icon={Plane} label={txt(lang, "Parvoz", "Перелёт", "Flight")} value={money(flightTotal)} />
              <EstimateRow icon={Hotel} label={txt(lang, "Turar joy", "Жильё", "Stay")} value={money(stayTotal)} />
              <EstimateRow icon={Car} label={txt(lang, "Transport", "Транспорт", "Transport")} value={money(rideTotal)} />
              <EstimateRow icon={Trees} label={txt(lang, "Ko‘ngilochar", "Развлечения", "Activities")} value={money(placesTotal)} />
              <div className="border-t border-[var(--line)] pt-3">
                <EstimateRow icon={Wallet} label={txt(lang, "Jami", "Итого", "Total")} value={money(total)} strong />
              </div>
              <EstimateRow icon={Users} label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, travelers)} />
              <EstimateRow icon={CalendarDays} label={txt(lang, "Davomiylik", "Длительность", "Duration")} value={`${nights} ${txt(lang, "tun", "ночей", "nights")}`} />
            </dl>
            <label className="mt-4 block text-[14px] text-[var(--muted)]">
              {txt(lang, "Xohlagan byudjet", "Желаемый бюджет", "Desired budget")}
              <input
                inputMode="numeric"
                value={budget}
                onChange={(event) => setBudget(event.target.value.replace(/[^\d]/g, ""))}
                placeholder="2500"
                className="mt-1 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]"
              />
            </label>
            <p className={`mt-3 text-[15px] ${hasBudget && total > budgetValue ? "text-[var(--booking-error)]" : "text-[var(--accent)]"}`}>
              {!hasBudget
                ? txt(lang, "Byudjet kiritilmagan.", "Бюджет не указан.", "No budget entered.")
                : total <= budgetValue
                  ? txt(lang, "Hisoblangan summa byudjetga sig‘adi.", "Рассчитанная сумма укладывается в бюджет.", "The calculated total fits the budget.")
                  : txt(lang, "Hisoblangan summa byudjetdan oshadi.", "Рассчитанная сумма выше бюджета.", "The calculated total is over the budget.")}
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

function EstimateRow({ label, value, strong, icon: Icon }: { label: string; value: string; strong?: boolean; icon: LucideIcon }) {
  return (
    <div className="tb-estimate-row" data-total={strong || undefined}>
      <dt><Icon size={18} /><span>{label}</span></dt>
      <dd>{value}</dd>
    </div>
  );
}

function SummaryRow({ label, value, onEdit, edit, icon: Icon }: { label: string; value: string; onEdit: () => void; edit: string; icon: LucideIcon }) {
  return (
    <div className="tb-summary-row">
      <Icon size={22} />
      <div>
        <p className="text-[14px] text-[var(--muted)]">{label}</p>
        <p className="mt-1">{value}</p>
      </div>
      <button type="button" onClick={onEdit} className="shrink-0 text-[14px] text-[var(--accent)]">{edit}</button>
    </div>
  );
}
