import { getTour, tours } from "@/data/tours";
import { DemoActivity, DemoFlight, DemoStay, DemoTransport } from "@/types/trip";

export const departureCities = [
  { id: "tashkent", name: "Toshkent" },
  { id: "samarkand", name: "Samarqand" },
  { id: "bukhara", name: "Buxoro" },
];

const flightHours: Record<string, [string, string]> = {
  "dubai-detail-page": ["4 soat 25 daqiqa", "7 soat 10 daqiqa"],
  "istanbul-detail-page": ["4 soat 50 daqiqa", "8 soat 15 daqiqa"],
  "bali-detail-page": ["11 soat 40 daqiqa", "16 soat 20 daqiqa"],
  "santorini-detail-page": ["7 soat 05 daqiqa", "11 soat 30 daqiqa"],
  "tayland-detail-page": ["6 soat 45 daqiqa", "10 soat 10 daqiqa"],
  "maldives-detail-page": ["7 soat 30 daqiqa", "12 soat 05 daqiqa"],
  "paris-detail-page": ["6 soat 55 daqiqa", "10 soat 40 daqiqa"],
  "tokyo-detail-page": ["9 soat 15 daqiqa", "14 soat 00 daqiqa"],
};

export function flightsFor(slug: string): DemoFlight[] {
  const tour = getTour(slug);
  if (!tour) return [];
  const [direct, via] = flightHours[slug] ?? ["6 soat", "10 soat"];
  const base = Math.round(tour.price * 0.55);
  return [
    {
      id: `${slug}-direct-eco`,
      airline: "Namuna Air",
      departTime: "08:40",
      arriveTime: "13:05",
      returnDepart: "18:20",
      returnArrive: "22:45",
      duration: direct,
      stops: 0,
      cabin: "economy",
      pricePerPerson: base,
    },
    {
      id: `${slug}-via-eco`,
      airline: "Demo Sky",
      departTime: "02:15",
      arriveTime: "12:40",
      returnDepart: "23:10",
      returnArrive: "09:20",
      duration: via,
      stops: 1,
      cabin: "economy",
      pricePerPerson: Math.round(base * 0.78),
    },
    {
      id: `${slug}-direct-biz`,
      airline: "Olive Route",
      departTime: "10:30",
      arriveTime: "14:55",
      returnDepart: "16:00",
      returnArrive: "20:25",
      duration: direct,
      stops: 0,
      cabin: "business",
      pricePerPerson: Math.round(base * 1.7),
    },
  ];
}

export function staysFor(slug: string): DemoStay[] {
  const tour = getTour(slug);
  if (!tour) return [];
  return [
    {
      id: `${slug}-hotel`,
      name: `Namuna Hotel ${tour.name}`,
      kind: "hotel",
      area: [`${tour.name} markazi`, `Центр: ${tour.name}`, `Central ${tour.name}`],
      description: [
        `${tour.name}dagi namuna mehmonxona. Bu haqiqiy bron emas.`,
        `Образец отеля в городе ${tour.name}. Это не реальное бронирование.`,
        `Sample hotel in ${tour.name}. This is not a real booking.`,
      ],
      amenities: ["wifi", "breakfast", "pool"],
      pricePerNight: Math.max(90, Math.round(tour.price * 0.18)),
      image: tour.image,
    },
    {
      id: `${slug}-hostel`,
      name: `Namuna Hostel ${tour.name}`,
      kind: "hostel",
      area: [`${tour.name}, yotoq o‘rin`, `Место в хостеле: ${tour.name}`, `Hostel bed in ${tour.name}`],
      description: [
        "Namuna xostel: narx bir kishi va bir tun uchun.",
        "Образец хостела: цена за одного человека и одну ночь.",
        "Sample hostel: the price is per person, per night.",
      ],
      amenities: ["wifi", "kitchen", "locker"],
      pricePerNight: Math.max(28, Math.round(tour.price * 0.045)),
      image: tour.image,
    },
  ];
}

export function transportFor(slug: string): DemoTransport[] {
  const tour = getTour(slug);
  if (!tour) return [];
  const day = Math.max(42, Math.round(tour.price * 0.06));
  return [
    {
      id: `${slug}-taxi`,
      kind: "taxi",
      name: ["Aeroport taksisi", "Такси из аэропорта", "Airport taxi"],
      description: ["Guruh uchun bir martalik namuna yo‘l.", "Одна поездка на группу, образец цены.", "One sample ride for the group."],
      price: Math.max(24, Math.round(tour.price * 0.04)),
      perDay: false,
    },
    {
      id: `${slug}-transfer`,
      kind: "transfer",
      name: ["Mehmonxonagacha transfer", "Трансфер до отеля", "Hotel transfer"],
      description: ["Aeroportdan turar joygacha namuna transfer.", "Образец трансфера от аэропорта до жилья.", "Sample transfer from the airport to the stay."],
      price: Math.max(38, Math.round(tour.price * 0.055)),
      perDay: false,
    },
    {
      id: `${slug}-car`,
      kind: "car",
      name: ["Avtomobil ijarasi", "Аренда автомобиля", "Car rental"],
      description: ["Kunlik namuna ijara. Narx tunlar soniga ko‘payadi.", "Образец аренды за день. Цена умножается на число ночей.", "Sample daily rental. The price is multiplied by the number of nights."],
      price: day,
      perDay: true,
    },
    {
      id: `${slug}-other`,
      kind: "other",
      name: ["Shahar bo‘ylab chipta", "Проездной по городу", "City travel pass"],
      description: ["Butun guruh uchun bir martalik namuna chipta.", "Образец проездного на всю группу.", "Sample pass for the whole group."],
      price: Math.max(18, Math.round(tour.price * 0.03)),
      perDay: false,
    },
  ];
}

export function activitiesFor(slug: string): DemoActivity[] {
  const tour = getTour(slug);
  if (!tour) return [];
  const paid = Math.max(22, Math.round(tour.price * 0.04));
  return [
    {
      id: `${slug}-park`,
      kind: "park",
      name: [`${tour.name} bog‘i`, `Парк: ${tour.name}`, `${tour.name} park`],
      description: [
        "Ochiq namuna joy. Tashrif bepul deb belgilangan.",
        "Открытое место-образец. Визит отмечен как бесплатный.",
        "Open sample place. The visit is marked free.",
      ],
      duration: ["1 soat 30 daqiqa", "1 час 30 минут", "1 hour 30 minutes"],
      pricePerPerson: 0,
      image: tour.image,
    },
    {
      id: `${slug}-museum`,
      kind: "museum",
      name: [`${tour.name} muzeyi`, `Музей: ${tour.name}`, `${tour.name} museum`],
      description: [
        "Namuna muzey tashrifi. Haqiqiy chipta emas.",
        "Образец посещения музея. Это не настоящий билет.",
        "Sample museum visit. This is not a real ticket.",
      ],
      duration: ["2 soat", "2 часа", "2 hours"],
      pricePerPerson: paid,
      image: tour.image,
    },
    {
      id: `${slug}-history`,
      kind: "history",
      name: [`${tour.name} tarixiy joyi`, `Историческое место: ${tour.name}`, `${tour.name} historic site`],
      description: [
        "Tarixiy nuqta bo‘yicha namuna ekskursiya.",
        "Образец экскурсии по исторической точке.",
        "Sample visit to a historic point.",
      ],
      duration: ["3 soat", "3 часа", "3 hours"],
      pricePerPerson: paid + 12,
      image: tour.image,
    },
    {
      id: `${slug}-nature`,
      kind: "nature",
      name: [`${tour.name} tabiat yo‘li`, `Природная локация: ${tour.name}`, `${tour.name} nature stop`],
      description: [
        "Tabiat yoki ko‘ngilochar namuna dastur.",
        "Образец природной или развлекательной программы.",
        "Sample nature or leisure activity.",
      ],
      duration: ["4 soat", "4 часа", "4 hours"],
      pricePerPerson: paid + 6,
      image: tour.image,
    },
  ];
}

export function builderDestinations() {
  return tours;
}
