// Historical records: local service pricing and auth artwork only. Live catalogs use services/api/tours.
import { Tour } from "@/types/tour";

export const tours: Tour[] = [
  {
    id: 1,
    slug: "dubai-detail-page",
    name: "Dubai",
    country: "Birlashgan Arab Amirliklari",
    flag: "🇦🇪",
    price: 680,
    image:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200",
    description:
      "Dubayning zamonaviy osmono‘par binolari, hashamatli mehmonxonalari va unutilmas sayohatlari bilan tanishing.",
    duration: "7 kun / 6 tun",
    category: "Shahar sayohati",
    badge: "Top tanlov",
  },
  {
    id: 2,
    slug: "istanbul-detail-page",
    name: "Istanbul",
    country: "Turkiya",
    flag: "🇹🇷",
    price: 590,
    image:
      "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=1200",
    description:
      "Istanbulning tarixiy masjidlari, Bosfor manzaralari va boy madaniyati bilan tanishing.",
    duration: "6 kun / 5 tun",
    category: "Madaniy sayohat",
    badge: "Mashhur",
  },
  {
    id: 3,
    slug: "bali-detail-page",
    name: "Bali",
    country: "Indoneziya",
    flag: "🇮🇩",
    price: 950,
    image:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200",
    description:
      "Bali orolining tropik tabiatidan, go‘zal plyajlaridan va betakror dam olish maskanlaridan zavqlaning.",
    duration: "8 kun / 7 tun",
    category: "Dam olish",
    badge: "Ajoyib manzil",
  },
  {
    id: 4,
    slug: "santorini-detail-page",
    name: "Santorini",
    country: "Gretsiya",
    flag: "🇬🇷",
    price: 1450,
    image:
      "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=1200",
    description:
      "Santorinining oq uylar, moviy gumbazlar va dengiz ustidagi quyosh botishi bilan mashhur manzaralarini kashf eting.",
    duration: "7 kun / 6 tun",
    category: "Dam olish",
  },
  {
    id: 5,
    slug: "tayland-detail-page",
    name: "Bangkok",
    country: "Tailand",
    flag: "🇹🇭",
    price: 750,
    image:
      "https://images.unsplash.com/photo-1508004680771-708b02aabdc0?w=1200",
    description:
      "Bangkokning qadimiy ibodatxonalari, rang-barang bozorlari va zamonaviy hayoti bilan tanishing.",
    duration: "7 kun / 6 tun",
    category: "Shahar sayohati",
  },
  {
    id: 6,
    slug: "maldives-detail-page",
    name: "Maldiv orollari",
    country: "Maldiv",
    flag: "🇲🇻",
    price: 1800,
    image:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200",
    description:
      "Moviy okean, oq qumli plyajlar va suv ustidagi hashamatli villalarda unutilmas dam oling.",
    duration: "8 kun / 7 tun",
    category: "Dam olish",
    badge: "Mashhur",
  },
  {
    id: 7,
    slug: "paris-detail-page",
    name: "Parij",
    country: "Fransiya",
    flag: "🇫🇷",
    price: 1200,
    image:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200",
    description:
      "Eyfel minorasi, tarixiy ko‘chalar, muzeylar va Parijning betakror muhitini his eting.",
    duration: "6 kun / 5 tun",
    category: "Madaniy sayohat",
    badge: "Ajoyib manzil",
  },
  {
    id: 8,
    slug: "tokyo-detail-page",
    name: "Tokio",
    country: "Yaponiya",
    flag: "🇯🇵",
    price: 1050,
    image:
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200",
    description:
      "Tokioning zamonaviy texnologiyalari, yapon madaniyati va ajoyib manzaralarini kashf eting.",
    duration: "7 kun / 6 tun",
    category: "Shahar sayohati",
    badge: "Yangi yo‘nalish",
  },
];

export function getTour(slug: string) {
  return tours.find((tour) => tour.slug === slug);
}