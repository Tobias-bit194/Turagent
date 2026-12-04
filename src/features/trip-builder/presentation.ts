import { departureCities } from "@/data/tripBuilder";
import { localizeTour, phrase } from "@/i18n/content";
import { txt, type Lang } from "@/i18n/text";
import type { Copy, DemoStay } from "@/types/trip";
import type { Tour } from "@/types/tour";
import type { Flight } from "@/types/flight";

export function flightsForSelection(flights: Flight[], slug: string, departureId: string) {
  const departure = departureCities.find((city) => city.id === departureId);
  return departure ? flights.filter((flight) => flight.destinationSlug === slug && flight.departureAirport.trim().toUpperCase() === departure.airport) : [];
}
export function copyText(copy: Copy, lang: Lang, tour?: Tour) {
  const text = txt(lang, ...copy);
  return tour ? text.replaceAll(tour.name, localizeTour(tour, lang).name) : text;
}
export function stayName(stay: DemoStay, lang: Lang, tour?: Tour) {
  const name = tour ? stay.name.replaceAll(tour.name, localizeTour(tour, lang).name) : stay.name;
  return name.replace(/^Namuna Hotel /, txt(lang, "Namuna Hotel ", "Демо-отель ", "Demo Hotel ")).replace(/^Namuna Hostel /, txt(lang, "Namuna Hostel ", "Демо-хостел ", "Demo Hostel ")).replace(/^Namuna Resort /, txt(lang, "Namuna Resort ", "Демо-курорт ", "Demo Resort "));
}
export function departureName(id: string, lang: Lang) {
  const city = departureCities.find((city) => city.id === id);
  return city ? `${phrase(lang, city.name)} (${city.airport})` : id;
}
