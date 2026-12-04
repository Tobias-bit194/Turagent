import { staysFor, transportFor } from "@/data/tripBuilder";
import { phrase } from "@/i18n/content";
import type { Hotel, Transport } from "@/types/services";
import type { Copy, DemoStay, DemoTransport } from "@/types/trip";

function sameText(value: string): Copy { return [value, value, value]; }
function hotelDescription(hotel: Hotel): Copy {
  if (!hotel.description.startsWith(`${hotel.city} yo‘nalishi uchun`)) return sameText(hotel.description);
  const ruCity = phrase("ru", hotel.city), enCity = phrase("en", hotel.city);
  return hotel.type === "hostel" ? [hotel.description, `Демонстрационный хостел: ${ruCity}. Цена за человека за ночь. Это не реальная бронь.`, `Demo hostel in ${enCity}. Price per person per night. This is not a real booking.`]
    : [hotel.description, `Демонстрационный отель: ${ruCity}. Цена за номер за ночь. Это не реальная бронь.`, `Demo hotel in ${enCity}. Price per room per night. This is not a real booking.`];
}
function transportName(row: Transport): Copy {
  if (row.name === "Hulhumale Land Transfer") return ["Hulhumale quruqlik transferi", "Hulhumale: сухопутный трансфер", row.name];
  if (row.name === "Venice Mainland Transfer") return ["Venetsiya quruqlik transferi", "Венеция: трансфер по суше", row.name];
  const ru = phrase("ru", row.city), en = phrase("en", row.city);
  if (row.name === `${row.city} Airport Transfer`) return [`${row.city} aeroport transferi`, `${ru}: трансфер из аэропорта`, `${en} airport transfer`];
  if (row.name === `${row.city} Airport Taxi`) return [`${row.city} aeroport taksisi`, `${ru}: такси из аэропорта`, `${en} airport taxi`];
  if (row.name === `${row.city} Car Rental`) return [`${row.city}: avtomobil ijarasi`, `${ru}: аренда автомобиля`, `${en} car rental`];
  return sameText(row.name);
}
function transportDescription(row: Transport): Copy {
  if (row.description === "Hulhumale va aeroport o‘rtasida quruqlikdagi namuna transfer. Boshqa orollarga qayiq yoki gidrosamolyot kiritilmagan. Narx bir safar uchun. Haqiqiy bron emas.") return [row.description, "Демонстрационный сухопутный трансфер между Hulhumale и аэропортом. Катер или гидросамолёт к другим островам не включён. Цена за поездку. Это не реальная бронь.", "Demo land transfer between Hulhumale and the airport. Boats or seaplanes to other islands are not included. Price per trip. This is not a real booking."];
  if (row.description === "Aeroport va Venetsiyaning avtomobil kirishi mumkin bo‘lgan hududlari o‘rtasida namuna transfer. Suv transporti kiritilmagan. Narx bir safar uchun. Haqiqiy bron emas.") return [row.description, "Демонстрационный трансфер между аэропортом и доступными для автомобиля районами Венеции. Водный транспорт не включён. Цена за поездку. Это не реальная бронь.", "Demo transfer between the airport and car-accessible areas of Venice. Water transport is not included. Price per trip. This is not a real booking."];
  if (row.description === "Aeroportdan turar joy hududigacha namuna transfer. Narx bir avtomobil va bir safar uchun. Haqiqiy bron emas.") return [row.description, "Демонстрационный трансфер из аэропорта к жилью. Цена за автомобиль за поездку. Это не реальная бронь.", "Demo airport transfer to the stay area. Price per vehicle per trip. This is not a real booking."];
  if (row.description === "Aeroportdan shahar hududigacha bir martalik namuna taksi xizmati. Narx bir avtomobil va bir safar uchun. Haqiqiy bron emas.") return [row.description, "Демонстрационное такси из аэропорта в город. Цена за автомобиль за поездку. Это не реальная бронь.", "Demo taxi from the airport to the city. Price per vehicle per trip. This is not a real booking."];
  if (row.description === "Mustaqil sayohat uchun kunlik namuna avtomobil ijarasi. Narx bir avtomobil va bir kun uchun. Haqiqiy bron emas.") return [row.description, "Демонстрационная аренда автомобиля. Цена за автомобиль за день. Это не реальная бронь.", "Demo car rental. Price per vehicle per day. This is not a real booking."];
  return sameText(row.description);
}
function vehicleName(value?: string): Copy | undefined {
  if (!value) return undefined;
  const names: Record<string, Copy> = {
    "Standard car": ["Standart avtomobil", "Стандартный автомобиль", "Standard car"],
    "Standard sedan": ["Standart sedan", "Стандартный седан", "Standard sedan"],
    "Passenger car": ["Yengil avtomobil", "Легковой автомобиль", "Passenger car"],
  };
  return names[value] ?? sameText(value);
}

// Each original generic demo slot is replaced at most once, by stable kind + slug.
// All other local variants remain available and explicitly marked as local demos.
export function hotelOptions(hotels: Hotel[], slug: string): DemoStay[] {
  const local = [...staysFor(slug)];
  const remote = hotels.filter((row) => row.destinationSlug === slug).map((row): DemoStay => {
    const index = local.findIndex((item) => item.kind === row.type && item.id === `${slug}-${row.type}`);
    const original = index >= 0 ? local.splice(index, 1)[0] : undefined;
    return {
      id: `hotel:${row.id}`, apiId: row.id, source: "api", destinationSlug: slug,
      legacyIds: original ? [original.id] : [], name: row.name, kind: row.type,
      area: row.address ? sameText(row.address) : original?.area ?? sameText(row.city),
      description: row.description ? hotelDescription(row) : original?.description ?? sameText(""),
      amenities: row.amenities, pricePerNight: row.pricePerNight, image: row.image,
      galleryImages: row.galleryImages, capacity: row.capacity, rating: row.rating, stars: row.stars,
      available: row.available,
      localSupplement: original ? { area: original.area, description: original.description, amenities: original.amenities.filter((name) => !row.amenities.includes(name)) } : undefined,
    };
  });
  return [...remote, ...local.map((row): DemoStay => ({ ...row, source: "local", destinationSlug: slug }))];
}
export function transportOptions(transport: Transport[], slug: string): DemoTransport[] {
  const local = [...transportFor(slug)];
  const remote = transport.filter((row) => row.destinationSlug === slug).map((row): DemoTransport => {
    const kind = row.type === "car_rental" ? "car" : row.type;
    const index = local.findIndex((item) => item.kind === kind && item.id === `${slug}-${kind}`);
    const original = index >= 0 ? local.splice(index, 1)[0] : undefined;
    return {
      id: `transport:${row.id}`, apiId: row.id, source: "api", destinationSlug: slug,
      legacyIds: original ? [original.id] : [], kind, name: transportName(row),
      description: row.description ? transportDescription(row) : original?.description ?? sameText(""),
      price: row.price, perDay: row.priceType === "per_day", priceType: row.priceType,
      image: row.image, galleryImages: row.galleryImages, capacity: row.capacity, luggage: row.luggage,
      vehicle: vehicleName(row.vehicle), features: row.features, available: row.available,
      localSupplement: original ? { name: original.name, description: original.description } : undefined,
    };
  });
  return [...remote, ...local.map((row): DemoTransport => ({ ...row, source: "local", destinationSlug: slug }))];
}
export function selectedService<T extends { id: string; legacyIds?: string[]; available?: boolean }>(options: T[], id: string | null) {
  return options.find((row) => (row.id === id || !!id && row.legacyIds?.includes(id)) && row.available !== false) ?? null;
}

export const serviceFeatures: Record<string, Copy> = {
  wifi: ["Wi‑Fi", "Wi‑Fi", "Wi‑Fi"], breakfast: ["Nonushta", "Завтрак", "Breakfast"], pool: ["Basseyn", "Бассейн", "Pool"], kitchen: ["Oshxona", "Кухня", "Kitchen"], locker: ["Javon", "Шкафчик", "Locker"],
  air_conditioning: ["Konditsioner", "Кондиционер", "Air conditioning"], parking: ["Avtoturargoh", "Парковка", "Parking"],
  professional_driver: ["Professional haydovchi", "Профессиональный водитель", "Professional driver"],
  airport_pickup: ["Aeroportda kutib olish", "Встреча в аэропорту", "Airport pickup"], self_drive: ["Haydovchisiz", "Без водителя", "Self drive"],
};
