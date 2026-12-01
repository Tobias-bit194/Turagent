"use client";

import { useState, useSyncExternalStore } from "react";
import { Bus, Car, Check, Ticket, Trees } from "lucide-react";
import { activitiesFor, builderDestinations, departureCities, flightsFor, staysFor, transportFor } from "@/data/tripBuilder";
import { getTour } from "@/data/tours";
import { useLang } from "@/context/LanguageContext";
import { Lang, peopleCount, txt } from "@/i18n/text";
import { Copy, DemoTransport, SavedTrip } from "@/types/trip";
import { getSavedServerSnapshot, getSavedSnapshot, saveTripLocally, subscribeSaved } from "@/features/trip-builder/savedTrips";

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

function line(lang: Lang, copy: Copy) {
  return txt(lang, copy[0], copy[1], copy[2]);
}

const amenityLabel: Record<string, Copy> = {
  wifi: ["Wi‑Fi", "Wi‑Fi", "Wi‑Fi"],
  breakfast: ["Nonushta", "Завтрак", "Breakfast"],
  pool: ["Basseyn", "Бассейн", "Pool"],
  kitchen: ["Oshxona", "Кухня", "Kitchen"],
  locker: ["Javon", "Шкафчик", "Locker"],
};

function transportIcon(kind: DemoTransport["kind"]) {
  if (kind === "transfer") return Bus;
  if (kind === "other") return Ticket;
  if (kind === "car") return Car;
  return Car;
}

export default function TripBuilderPageContent() {
  const lang = useLang();
  const saved = useSyncExternalStore(subscribeSaved, getSavedSnapshot, getSavedServerSnapshot);
  const [step, setStep] = useState(0);
  const [maxStep, setMaxStep] = useState(0);
  const [destinationSlug, setDestinationSlug] = useState("");
  const [departureId, setDepartureId] = useState("tashkent");
  const [departDate, setDepartDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [flightId, setFlightId] = useState<string | null>(null);
  const [stayId, setStayId] = useState<string | null>(null);
  const [transportId, setTransportId] = useState<string | null>(null);
  const [activityIds, setActivityIds] = useState<string[]>([]);
  const [budget, setBudget] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const tour = destinationSlug ? getTour(destinationSlug) : undefined;
  const departure = departureCities.find((city) => city.id === departureId);
  const nights = nightsBetween(departDate, returnDate);
  const flights = destinationSlug ? flightsFor(destinationSlug) : [];
  const stays = destinationSlug ? staysFor(destinationSlug) : [];
  const rides = destinationSlug ? transportFor(destinationSlug) : [];
  const places = destinationSlug ? activitiesFor(destinationSlug) : [];
  const flight = flights.find((item) => item.id === flightId) ?? null;
  const stay = stays.find((item) => item.id === stayId) ?? null;
  const ride = rides.find((item) => item.id === transportId) ?? null;
  const chosenPlaces = places.filter((item) => activityIds.includes(item.id));

  const flightTotal = flight ? flight.pricePerPerson * travelers : 0;
  const stayTotal = stay ? stay.pricePerNight * nights * (stay.kind === "hostel" ? travelers : 1) : 0;
  const rideTotal = ride ? ride.price * (ride.perDay ? nights : 1) : 0;
  const placesTotal = chosenPlaces.reduce((sum, item) => sum + item.pricePerPerson * travelers, 0);
  const total = flightTotal + stayTotal + rideTotal + placesTotal;
  const budgetValue = Number(budget);
  const hasBudget = budget.trim() !== "" && Number.isFinite(budgetValue) && budgetValue > 0;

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
    setError("");
    setNotice("");
  }

  function chooseDestination(slug: string) {
    if (slug === destinationSlug) return;
    setDestinationSlug(slug);
    setFlightId(null);
    setStayId(null);
    setTransportId(null);
    setActivityIds([]);
    setError("");
  }

  function changeDepart(value: string) {
    setDepartDate(value);
    if (returnDate && value && returnDate < value) setReturnDate("");
    setError("");
  }

  function datesReady() {
    if (!destinationSlug) {
      setError(txt(lang, "Yo‘nalishni tanlang.", "Выберите направление.", "Choose a destination."));
      return false;
    }
    if (!departureId) {
      setError(txt(lang, "Jo‘nash shahrini tanlang.", "Выберите город вылета.", "Choose a departure city."));
      return false;
    }
    if (!departDate || !returnDate) {
      setError(txt(lang, "Jo‘nash va qaytish sanalarini tanlang.", "Выберите даты вылета и возвращения.", "Choose the departure and return dates."));
      return false;
    }
    if (returnDate < departDate) {
      setError(txt(lang, "Qaytish sanasi jo‘nashdan oldin bo‘lishi mumkin emas.", "Дата возвращения не может быть раньше вылета.", "The return date cannot be before departure."));
      return false;
    }
    return true;
  }

  function goNext() {
    if (step === 0 && !datesReady()) return;
    if (step === 1 && !flight) {
      setError(txt(lang, "Parvozni tanlang.", "Выберите перелёт.", "Choose a flight."));
      return;
    }
    go(Math.min(step + 1, 5));
  }

  function togglePlace(id: string) {
    setActivityIds((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  }

  function saveTrip() {
    if (!datesReady() || !flight) {
      setError(txt(lang, "Saqlash uchun yo‘nalish, sanalar va parvoz kerak.", "Чтобы сохранить, нужны направление, даты и перелёт.", "A destination, dates, and a flight are required to save."));
      return;
    }
    const record: SavedTrip = {
      id: `TRIP-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      destinationSlug,
      departureId,
      departDate,
      returnDate,
      travelers,
      flightId,
      stayId,
      transportId,
      activityIds,
      budget,
    };
    saveTripLocally(record);
    setError("");
    setNotice(txt(lang, "Sayohat shu brauzerda saqlandi. Bron va to‘lov qilinmadi.", "Путешествие сохранено в этом браузере. Бронь и оплата не выполнялись.", "The trip is saved in this browser. Nothing was booked or paid."));
  }

  function sendRequest() {
    if (!datesReady() || !flight || !tour || !departure) {
      setError(txt(lang, "So‘rov uchun yo‘nalish, sanalar va parvoz kerak.", "Для запроса нужны направление, даты и перелёт.", "A destination, dates, and a flight are required to send a request."));
      return;
    }
    const request = {
      id: `REQ-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      destination: `${tour.name}, ${tour.country}`,
      departDate,
      returnDate,
      travelers,
      flight: flight.airline,
      stay: stay?.name ?? "",
      transport: ride ? line(lang, ride.name) : "",
      activities: chosenPlaces.map((item) => line(lang, item.name)).join(", "),
      total,
      status: "pending" as const,
    };
    try {
      const stored: unknown = JSON.parse(localStorage.getItem("luxury-travel-trip-requests") ?? "[]");
      const list = Array.isArray(stored) ? stored : [];
      localStorage.setItem("luxury-travel-trip-requests", JSON.stringify([request, ...list].slice(0, 8)));
    } catch {
      // The notice still explains that nothing was delivered.
    }
    setError("");
    setNotice(txt(
      lang,
      "So‘rov shu brauzerda saqlandi. Serverga yuborilmadi. Admin uni o‘z panelidagi namuna so‘rovlarda ko‘rib, bron huquqini berishi yoki rad etishi mumkin.",
      "Запрос сохранен в этом браузере. На сервер он не отправлен. Администратор смотрит образцы в своей панели и может дать право на бронь или отклонить.",
      "The request is saved in this browser. It was not sent to a server. An admin reviews sample requests in the admin panel and can grant booking permission or reject them.",
    ));
  }

  function openSaved(trip: SavedTrip) {
    setDestinationSlug(trip.destinationSlug);
    setDepartureId(trip.departureId);
    setDepartDate(trip.departDate);
    setReturnDate(trip.returnDate);
    setTravelers(trip.travelers);
    setFlightId(trip.flightId);
    setStayId(trip.stayId);
    setTransportId(trip.transportId);
    setActivityIds(trip.activityIds);
    setBudget(trip.budget);
    setNotice("");
    go(5);
  }

  return (
    <div className="mx-auto w-[calc(100%-120px)] py-8">
      <p className="text-[13px] tracking-[4px] text-[var(--accent)]">LUXURY TRIP</p>
      <h1 className="mt-2 font-serif text-[40px] leading-none">{txt(lang, "O‘z sayohatingizni yarating", "Создайте своё путешествие", "Create your own trip")}</h1>
      <p className="mt-3 max-w-[760px] text-[16px] text-[var(--muted)]">
        {txt(
          lang,
          "Narxlar taxminiy namuna. Haqiqiy aviakompaniya, mehmonxona, bron va to‘lov ulanmagan. Soliq, komissiya va chegirma qo‘shilmaydi.",
          "Цены ориентировочные и демонстрационные. Реальные авиакомпании, отели, бронирование и оплата не подключены. Налоги, комиссии и скидки не добавляются.",
          "Prices are indicative samples. Real airlines, hotels, booking, and payment are not connected. Taxes, fees, and discounts are not added.",
        )}
      </p>

      <ol className="mt-6 grid grid-cols-6 gap-2">
        {steps.map((label, index) => {
          const open = index <= maxStep;
          const active = index === step;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={!open}
                onClick={() => open && go(index)}
                className={`flex h-[58px] w-full flex-col items-start justify-center rounded-xl border px-3 text-left text-[14px] ${active ? "border-[var(--accent)] bg-[var(--selected)] text-[var(--foreground)]" : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"} ${open ? "hover:border-[var(--accent)]" : "opacity-50"}`}
              >
                <span className="text-[12px] tracking-[1px] text-[var(--accent)]">{index + 1}</span>
                {label}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)_320px] items-start gap-6">
        <section className="trip-step min-w-0" key={step}>
          {error ? <p className="mb-4 rounded-lg border border-[var(--booking-error)] px-4 py-3 text-[15px] text-[var(--booking-error)]">{error}</p> : null}
          {notice ? <p className="mb-4 rounded-lg border border-[var(--accent)] bg-[var(--selected)] px-4 py-3 text-[15px]">{notice}</p> : null}

          {step === 0 ? (
            <div>
              <h2 className="text-[24px] font-semibold">{txt(lang, "Yo‘nalish va sanalar", "Направление и даты", "Destination and dates")}</h2>
              <div className="mt-4 grid grid-cols-2 gap-4">
                {builderDestinations().map((item) => {
                  const selected = item.slug === destinationSlug;
                  return (
                    <button key={item.slug} type="button" onClick={() => chooseDestination(item.slug)} aria-pressed={selected} className={`trip-card overflow-hidden rounded-2xl border text-left ${selected ? "border-[var(--accent)] bg-[var(--selected)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                      <div className="h-[150px] bg-cover bg-center" style={{ backgroundImage: `url('${item.image}')` }} />
                      <div className="p-4">
                        <p className="text-[18px] font-semibold">{item.flag} {item.name}</p>
                        <p className="mt-1 text-[14px] text-[var(--muted)]">{item.country}</p>
                        <p className="mt-2 line-clamp-2 text-[15px] text-[var(--secondary)]">{item.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 grid grid-cols-4 gap-3">
                <label className="text-[14px] text-[var(--muted)]">
                  {txt(lang, "Jo‘nash shahri", "Город вылета", "Departure city")}
                  <select value={departureId} onChange={(event) => setDepartureId(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]">
                    {departureCities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}
                  </select>
                </label>
                <label className="text-[14px] text-[var(--muted)]">
                  {txt(lang, "Jo‘nash sanasi", "Дата вылета", "Departure date")}
                  <input type="date" value={departDate} onChange={(event) => changeDepart(event.target.value)} className="mt-1 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]" />
                </label>
                <label className="text-[14px] text-[var(--muted)]">
                  {txt(lang, "Qaytish sanasi", "Дата возвращения", "Return date")}
                  <input type="date" value={returnDate} min={departDate || undefined} onChange={(event) => { setReturnDate(event.target.value); setError(""); }} className="mt-1 h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]" />
                </label>
                <div className="text-[14px] text-[var(--muted)]">
                  {txt(lang, "Sayohatchilar", "Путешественники", "Travelers")}
                  <div className="mt-1 flex h-11 items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--input)] px-3 text-[16px] text-[var(--foreground)]">
                    <button type="button" onClick={() => setTravelers((value) => Math.max(1, value - 1))} className="h-7 w-7 rounded-md border border-[var(--line)]">−</button>
                    <span>{travelers}</span>
                    <button type="button" onClick={() => setTravelers((value) => Math.min(12, value + 1))} className="h-7 w-7 rounded-md border border-[var(--line)]">+</button>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-[16px]">
                {txt(lang, "Davomiylik", "Длительность", "Duration")}: {nights} {txt(lang, "tun", "ночей", "nights")}
                {nights === 0 && departDate && returnDate ? ` — ${txt(lang, "turar joy va ijara 0 kun hisoblanadi", "жильё и аренда считаются как 0 дней", "the stay and rental count as 0 days")}` : ""}
              </p>
            </div>
          ) : null}

          {step === 1 && tour && departure ? (
            <div>
              <h2 className="text-[24px] font-semibold">{txt(lang, "Parvoz", "Перелёт", "Flight")}</h2>
              <p className="mt-2 text-[15px] text-[var(--muted)]">{txt(lang, "Namuna reyslar. Haqiqiy aviakompaniya taklifi emas. Narx bir kishi uchun, borish va kelish.", "Образцы рейсов, не предложения авиакомпаний. Цена за человека, туда и обратно.", "Sample flights, not airline offers. The price is per person, round trip.")}</p>
              <div className="mt-4 grid gap-3">
                {flights.map((item) => {
                  const selected = item.id === flightId;
                  return (
                    <button key={item.id} type="button" onClick={() => setFlightId(item.id)} aria-pressed={selected} className={`trip-card rounded-2xl border p-4 text-left ${selected ? "border-[var(--accent)] bg-[var(--selected)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[18px] font-semibold">{item.airline}</p>
                          <p className="mt-1 text-[16px]">{departure.name} → {tour.name}</p>
                          <p className="mt-2 text-[15px] text-[var(--secondary)]">{showDate(departDate)} · {item.departTime}–{item.arriveTime}</p>
                          <p className="text-[15px] text-[var(--secondary)]">{txt(lang, "Qaytish", "Обратно", "Return")} {showDate(returnDate)} · {item.returnDepart}–{item.returnArrive}</p>
                          <p className="mt-2 text-[14px] text-[var(--muted)]">{item.duration} · {item.stops === 0 ? txt(lang, "To‘g‘ridan-to‘g‘ri", "Прямой", "Direct") : txt(lang, "1 peresadka", "1 пересадка", "1 stop")} · {item.cabin === "economy" ? txt(lang, "Iqtisod", "Эконом", "Economy") : txt(lang, "Biznes", "Бизнес", "Business")}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[20px] font-semibold text-[var(--accent)]">{money(item.pricePerPerson)}</p>
                          <p className="text-[13px] text-[var(--muted)]">{txt(lang, "kishi", "человек", "person")}</p>
                          {selected ? <Check className="ml-auto mt-2 text-[var(--accent)]" size={18} /> : null}
                        </div>
                      </div>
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
              <div className="mt-4 grid grid-cols-2 gap-4">
                {stays.map((item) => {
                  const selected = item.id === stayId;
                  const itemTotal = item.pricePerNight * nights * (item.kind === "hostel" ? travelers : 1);
                  return (
                    <button key={item.id} type="button" onClick={() => setStayId(item.id)} aria-pressed={selected} className={`trip-card overflow-hidden rounded-2xl border text-left ${selected ? "border-[var(--accent)] bg-[var(--selected)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                      <div className="h-[150px] bg-cover bg-center" style={{ backgroundImage: `url('${item.image}')` }} />
                      <div className="p-4">
                        <p className="text-[18px] font-semibold">{item.name}</p>
                        <p className="mt-1 text-[14px] text-[var(--accent)]">{item.kind === "hotel" ? txt(lang, "Mehmonxona", "Отель", "Hotel") : txt(lang, "Xostel", "Хостел", "Hostel")} · {line(lang, item.area)}</p>
                        <p className="mt-2 text-[15px] text-[var(--secondary)]">{line(lang, item.description)}</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {item.amenities.map((amenity) => (
                            <span key={amenity} className="rounded-full border border-[var(--line)] px-2 py-1 text-[13px]">{line(lang, amenityLabel[amenity])}</span>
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
              <div className="mt-4 grid grid-cols-2 gap-4">
                {rides.map((item) => {
                  const selected = item.id === transportId;
                  const Icon = transportIcon(item.kind);
                  const itemTotal = item.price * (item.perDay ? nights : 1);
                  return (
                    <button key={item.id} type="button" onClick={() => setTransportId(item.id)} aria-pressed={selected} className={`trip-card rounded-2xl border p-4 text-left ${selected ? "border-[var(--accent)] bg-[var(--selected)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                      <Icon className="text-[var(--accent)]" size={22} />
                      <p className="mt-3 text-[18px] font-semibold">{line(lang, item.name)}</p>
                      <p className="mt-2 text-[15px] text-[var(--secondary)]">{line(lang, item.description)}</p>
                      <p className="mt-3 text-[16px] font-semibold">{money(item.price)}{item.perDay ? ` / ${txt(lang, "kun", "день", "day")}` : ""}</p>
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
              <div className="mt-4 grid grid-cols-2 gap-4">
                {places.map((item) => {
                  const selected = activityIds.includes(item.id);
                  return (
                    <button key={item.id} type="button" onClick={() => togglePlace(item.id)} aria-pressed={selected} className={`trip-card overflow-hidden rounded-2xl border text-left ${selected ? "border-[var(--accent)] bg-[var(--selected)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--accent)]"}`}>
                      <div className="h-[140px] bg-cover bg-center" style={{ backgroundImage: `url('${item.image}')` }} />
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-3">
                          <p className="text-[18px] font-semibold">{line(lang, item.name)}</p>
                          <Trees size={16} className="shrink-0 text-[var(--accent)]" />
                        </div>
                        <p className="mt-2 text-[15px] text-[var(--secondary)]">{line(lang, item.description)}</p>
                        <p className="mt-2 text-[14px] text-[var(--muted)]">{line(lang, item.duration)}</p>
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
              <h2 className="text-[24px] font-semibold">{txt(lang, "Sayohat yakuni", "Итог путешествия", "Trip summary")}</h2>
              <div className="mt-4 grid gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 text-[16px]">
                <SummaryRow label={txt(lang, "Yo‘nalish", "Направление", "Destination")} value={`${departure.name} → ${tour.name}, ${tour.country}`} onEdit={() => go(0)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                <SummaryRow label={txt(lang, "Sanalar", "Даты", "Dates")} value={`${showDate(departDate)} — ${showDate(returnDate)} · ${nights} ${txt(lang, "tun", "ночей", "nights")}`} onEdit={() => go(0)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                <SummaryRow label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, travelers)} onEdit={() => go(0)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                <SummaryRow label={txt(lang, "Parvoz", "Перелёт", "Flight")} value={flight ? `${flight.airline} · ${money(flightTotal)}` : txt(lang, "Tanlanmagan", "Не выбрано", "Not selected")} onEdit={() => go(1)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                <SummaryRow label={txt(lang, "Turar joy", "Жильё", "Stay")} value={stay ? `${stay.name} · ${money(stayTotal)}` : txt(lang, "Tanlanmagan", "Не выбрано", "Not selected")} onEdit={() => go(2)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                <SummaryRow label={txt(lang, "Transport", "Транспорт", "Transport")} value={ride ? `${line(lang, ride.name)} · ${money(rideTotal)}` : txt(lang, "Kerak emas", "Не нужен", "Not needed")} onEdit={() => go(3)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                <SummaryRow label={txt(lang, "Joylar", "Места", "Places")} value={chosenPlaces.length ? chosenPlaces.map((item) => line(lang, item.name)).join(", ") : txt(lang, "Tanlanmagan", "Не выбрано", "Not selected")} onEdit={() => go(4)} edit={txt(lang, "O‘zgartirish", "Изменить", "Change")} />
                <p className="border-t border-[var(--line)] pt-3 text-[20px] font-semibold">{txt(lang, "Taxminiy jami", "Ориентировочно", "Indicative total")}: {money(total)}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={saveTrip} className="gold-button rounded-lg px-5 py-3 text-[16px] font-semibold">{txt(lang, "Sayohatni saqlash", "Сохранить путешествие", "Save trip")}</button>
                <button type="button" onClick={sendRequest} className="rounded-lg border border-[var(--accent)] px-5 py-3 text-[16px] font-semibold text-[var(--accent)]">{txt(lang, "Adminga so‘rov yuborish", "Отправить запрос администратору", "Send request to admin")}</button>
              </div>
              {saved.length > 0 ? (
                <div className="mt-6">
                  <h3 className="text-[18px] font-semibold">{txt(lang, "Shu brauzerdagi sayohatlar", "Поездки в этом браузере", "Trips in this browser")}</h3>
                  <ul className="mt-3 grid gap-2">
                    {saved.map((item) => {
                      const savedTour = getTour(item.destinationSlug);
                      return (
                        <li key={item.id}>
                          <button type="button" onClick={() => openSaved(item)} className="flex w-full items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-left text-[15px] hover:border-[var(--accent)]">
                            <span>{item.id} · {savedTour?.name ?? item.destinationSlug} · {showDate(item.departDate)}</span>
                            <span className="text-[var(--accent)]">{txt(lang, "Ochish", "Открыть", "Open")}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : null}

          {step > 0 && !tour ? (
            <p className="text-[16px]">{txt(lang, "Avval yo‘nalishni tanlang.", "Сначала выберите направление.", "Choose a destination first.")}</p>
          ) : null}

          <div className="mt-6 flex items-center gap-3">
            {step > 0 ? (
              <button type="button" onClick={() => go(step - 1)} className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-5 py-3 text-[16px]">{txt(lang, "Orqaga", "Назад", "Back")}</button>
            ) : null}
            {step < 5 ? (
              <button type="button" onClick={goNext} className="gold-button rounded-lg px-5 py-3 text-[16px] font-semibold">{txt(lang, "Keyingi", "Далее", "Next")}</button>
            ) : null}
            {step === 2 ? (
              <button type="button" onClick={() => { setStayId(null); go(3); }} className="rounded-lg border border-[var(--line)] px-5 py-3 text-[16px] text-[var(--muted)]">{txt(lang, "Turar joysiz davom etish", "Продолжить без жилья", "Continue without a stay")}</button>
            ) : null}
            {step === 3 ? (
              <button type="button" onClick={() => { setTransportId(null); go(4); }} className="rounded-lg border border-[var(--line)] px-5 py-3 text-[16px] text-[var(--muted)]">{txt(lang, "O‘tkazib yuborish", "Пропустить", "Skip")}</button>
            ) : null}
            {step === 4 ? (
              <button type="button" onClick={() => { setActivityIds([]); go(5); }} className="rounded-lg border border-[var(--line)] px-5 py-3 text-[16px] text-[var(--muted)]">{txt(lang, "Joysiz davom etish", "Продолжить без мест", "Continue without places")}</button>
            ) : null}
          </div>
        </section>

        <aside className="sticky top-4 rounded-2xl border border-[var(--line-gold)] bg-[var(--surface)] p-5">
          <h2 className="text-[20px] font-semibold">{txt(lang, "Sayohat hisobingiz", "Смета путешествия", "Trip estimate")}</h2>
          <dl className="mt-4 grid gap-3 text-[15px]">
            <EstimateRow label={txt(lang, "Parvoz", "Перелёт", "Flight")} value={money(flightTotal)} />
            <EstimateRow label={txt(lang, "Turar joy", "Жильё", "Stay")} value={money(stayTotal)} />
            <EstimateRow label={txt(lang, "Transport", "Транспорт", "Transport")} value={money(rideTotal)} />
            <EstimateRow label={txt(lang, "Ko‘ngilochar", "Развлечения", "Activities")} value={money(placesTotal)} />
            <div className="border-t border-[var(--line)] pt-3">
              <EstimateRow label={txt(lang, "Jami", "Итого", "Total")} value={money(total)} strong />
            </div>
            <EstimateRow label={txt(lang, "Sayohatchilar", "Путешественники", "Travelers")} value={peopleCount(lang, travelers)} />
            <EstimateRow label={txt(lang, "Davomiylik", "Длительность", "Duration")} value={`${nights} ${txt(lang, "tun", "ночей", "nights")}`} />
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
  );
}

function EstimateRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-3 ${strong ? "text-[18px] font-semibold" : ""}`}>
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function SummaryRow({ label, value, onEdit, edit }: { label: string; value: string; onEdit: () => void; edit: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-[14px] text-[var(--muted)]">{label}</p>
        <p className="mt-1">{value}</p>
      </div>
      <button type="button" onClick={onEdit} className="shrink-0 text-[14px] text-[var(--accent)]">{edit}</button>
    </div>
  );
}
