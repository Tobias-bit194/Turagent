"use client";

import { useLang } from "@/context/LanguageContext";
import { localizeTour, phrase } from "@/i18n/content";
import { peopleCount, txt } from "@/i18n/text";
import type { SavedTrip } from "@/types/trip";
import { copyText, departureName, stayName } from "./presentation";
import { serviceFeatures } from "./serviceOptions";

export default function TripDetails({ trip }: { trip: SavedTrip }) {
  const lang = useLang();
  const snapshot = trip.snapshot;
  const view = snapshot ? localizeTour(snapshot.tour, lang) : undefined;
  const money = (value: number) => `$${value.toLocaleString("en-US")}`;
  const none = txt(lang, "Tanlanmagan", "Не выбрано", "Not selected");
  const rows = [
    [txt(lang, "Yo‘nalish", "Направление", "Destination"), view ? `${view.name}, ${view.country}` : trip.destinationSlug],
    [txt(lang, "Jo‘nash shahri", "Город вылета", "Departure city"), departureName(trip.departureId, lang)],
    [txt(lang, "Sanalar", "Даты", "Dates"), `${trip.departDate} — ${trip.returnDate}`],
    [txt(lang, "Sayohatchilar", "Путешественники", "Travelers"), peopleCount(lang, trip.travelers)],
    [txt(lang, "Byudjet", "Бюджет", "Budget"), trip.budget ? `$${trip.budget}` : "—"],
    [txt(lang, "Parvoz", "Перелёт", "Flight"), snapshot ? `${snapshot.flight.airline} · ${snapshot.flight.flightNumber} · ${snapshot.flight.departureAirport} → ${snapshot.flight.arrivalAirport}` : trip.flightId ?? none],
  ];
  if (snapshot) {
    const { flight, stay, transport, activities, costs } = snapshot;
    rows.push(
      [txt(lang, "Parvoz tafsilotlari (demo)", "Данные рейса (демо)", "Flight details (demo)"), `${flight.departureTime} → ${flight.arrivalTime} · ${flight.duration.replace(/soat/g, txt(lang, "soat", "ч", "h")).replace(/daqiqa/g, txt(lang, "daqiqa", "мин", "min"))} · ${phrase(lang, flight.flightClass)} · ${txt(lang, "Peresadkalar", "Пересадки", "Stops")}: ${flight.stops} · ${txt(lang, "Bagaj", "Багаж", "Baggage")}: ${flight.baggage} · ${money(flight.price)} / ${txt(lang, "kishi", "чел.", "person")}`],
      [txt(lang, "Turar joy", "Жильё", "Stay"), stay ? `${stayName(stay, lang, snapshot.tour)} · ${copyText(stay.area, lang, snapshot.tour)} · ${money(stay.pricePerNight)} / ${txt(lang, "tun", "ночь", "night")}` : none],
      [txt(lang, "Transport", "Транспорт", "Transport"), transport ? `${copyText(transport.name, lang, snapshot.tour)} · ${copyText(transport.description, lang, snapshot.tour)}` : none],
      [txt(lang, "Joylar", "Места", "Activities"), activities.length ? activities.map((item) => `${copyText(item.name, lang, snapshot.tour)} · ${money(item.pricePerPerson)} / ${txt(lang, "kishi", "чел.", "person")}`).join("; ") : none],
      [txt(lang, "Saqlangan smeta", "Сохранённая смета", "Saved estimate"), `${txt(lang, "Parvoz", "Перелёт", "Flight")}: ${money(costs.flight)} · ${txt(lang, "Turar joy", "Жильё", "Stay")}: ${money(costs.stay)} · ${txt(lang, "Transport", "Транспорт", "Transport")}: ${money(costs.transport)} · ${txt(lang, "Joylar", "Места", "Activities")}: ${money(costs.activities)}`],
      [txt(lang, "Jami", "Итого", "Total"), money(costs.total)],
    );
    const feature = (key: string) => txt(lang, ...(serviceFeatures[key] ?? [key, key, key]));
    if (stay) {
      rows.push([txt(lang, "Turar joy manbasi", "Источник жилья", "Stay source"), stay.source === "api" ? txt(lang, "Namuna katalogi", "Демонстрационный каталог", "Demo catalog") : txt(lang, "Mahalliy demo", "Локальное демо", "Local demo")]);
      if (stay.amenities.length) rows.push([txt(lang, "Qulayliklar", "Удобства", "Amenities"), stay.amenities.map(feature).join(", ")]);
      if (stay.localSupplement) rows.push([txt(lang, "Turar joy: mahalliy demo qo‘shimcha", "Жильё: локальное демодополнение", "Stay: local demo supplement"), [copyText(stay.localSupplement.area, lang, snapshot.tour), copyText(stay.localSupplement.description, lang, snapshot.tour), ...stay.localSupplement.amenities.map(feature)].join(" · ")]);
    }
    if (transport) {
      rows.push([txt(lang, "Transport hisobi", "Расчёт транспорта", "Transport pricing"), `${money(transport.price)} / ${transport.perDay ? txt(lang, "kun", "день", "day") : txt(lang, "safar", "поездка", "trip")}`]);
      rows.push([txt(lang, "Transport manbasi", "Источник транспорта", "Transport source"), transport.source === "api" ? txt(lang, "Namuna katalogi", "Демонстрационный каталог", "Demo catalog") : txt(lang, "Mahalliy demo", "Локальное демо", "Local demo")]);
      if (transport.vehicle || transport.capacity !== undefined || transport.luggage !== undefined) rows.push([txt(lang, "Avtomobil", "Автомобиль", "Vehicle"), [transport.vehicle ? copyText(transport.vehicle, lang, snapshot.tour) : "", transport.capacity !== undefined ? `${txt(lang, "Sig‘im", "Вместимость", "Capacity")}: ${transport.capacity}` : "", transport.luggage !== undefined ? `${txt(lang, "Bagaj", "Багаж", "Luggage")}: ${transport.luggage}` : ""].filter(Boolean).join(" · ")]);
      if (transport.features?.length) rows.push([txt(lang, "Transport qulayliklari", "Особенности транспорта", "Transport features"), transport.features.map(feature).join(", ")]);
      if (transport.localSupplement) rows.push([txt(lang, "Transport: mahalliy demo qo‘shimcha", "Транспорт: локальное демодополнение", "Transport: local demo supplement"), copyText(transport.localSupplement.description, lang, snapshot.tour)]);
    }
  } else {
    rows.push([txt(lang, "Turar joy / transport / joylar", "Жильё / транспорт / места", "Stay / transport / activities"), [trip.stayId, trip.transportId, ...trip.activityIds].filter(Boolean).join(" · ") || none]);
  }
  return <div className="mt-4">
    <dl className="grid gap-4 text-[14px]">{rows.map(([label, value]) => <div key={label}><dt className="text-[var(--muted)]">{label}</dt><dd className="mt-1 break-words font-medium">{value}</dd></div>)}</dl>
    <p className="mt-4 text-[13px] text-[var(--muted)]">{snapshot
      ? txt(lang, "Saqlash vaqtidagi demo narxlar. Sanalarga jadval, qaytish bileti va bron tasdiqlanmagan.", "Демонстрационные цены на момент сохранения. Расписание на даты, обратный билет и бронь не подтверждены.", "Demo prices at the time of saving. Dated schedules, return tickets and bookings are not confirmed.")
      : txt(lang, "Eski yozuvda xizmat tafsilotlari saqlanmagan. Uni konstruktorda tahrirlash mumkin.", "В старой записи нет снимка услуг. Маршрут можно отредактировать в конструкторе.", "This older record has no service snapshot. You can edit it in the trip builder.")}</p>
  </div>;
}
