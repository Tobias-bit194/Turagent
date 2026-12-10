import type { Faq } from "@/types/faq";
import type { TravelMessage } from "@/types/message";
import type { Tour } from "@/types/tour";
import { faqs } from "@/data/faq";
import type { Lang } from "./text";

type Trio = Record<Lang, string>;

const phraseMap: Record<string, Trio> = {
  "Italiya": {"uz":"Italiya","ru":"Италия","en":"Italy"},
  "Buyuk Britaniya": {"uz":"Buyuk Britaniya","ru":"Великобритания","en":"United Kingdom"},
  "Ispaniya": {"uz":"Ispaniya","ru":"Испания","en":"Spain"},
  "Niderlandiya": {"uz":"Niderlandiya","ru":"Нидерланды","en":"Netherlands"},
  "Avstriya": {"uz":"Avstriya","ru":"Австрия","en":"Austria"},
  "Chexiya": {"uz":"Chexiya","ru":"Чехия","en":"Czechia"},
  "Vengriya": {"uz":"Vengriya","ru":"Венгрия","en":"Hungary"},
  "Portugaliya": {"uz":"Portugaliya","ru":"Португалия","en":"Portugal"},
  "Janubiy Koreya": {"uz":"Janubiy Koreya","ru":"Южная Корея","en":"South Korea"},
  "AQSH": {"uz":"AQSH","ru":"США","en":"United States"},
  "Singapur": {"uz":"Singapur","ru":"Сингапур","en":"Singapore"},
  "Malayziya": {"uz":"Malayziya","ru":"Малайзия","en":"Malaysia"},
  "Vyetnam": {"uz":"Vyetnam","ru":"Вьетнам","en":"Vietnam"},
  "Dubai": {"uz":"Dubai","ru":"Дубай","en":"Dubai"},
  "Istanbul": {"uz":"Istanbul","ru":"Стамбул","en":"Istanbul"},
  "Bali": {"uz":"Bali","ru":"Бали","en":"Bali"},
  "Santorini": {"uz":"Santorini","ru":"Санторини","en":"Santorini"},
  "Bangkok": {"uz":"Bangkok","ru":"Бангкок","en":"Bangkok"},
  "Rim": {"uz":"Rim","ru":"Рим","en":"Rome"},
  "Venetsiya": {"uz":"Venetsiya","ru":"Венеция","en":"Venice"},
  "Florensiya": {"uz":"Florensiya","ru":"Флоренция","en":"Florence"},
  "Milan": {"uz":"Milan","ru":"Милан","en":"Milan"},
  "London": {"uz":"London","ru":"Лондон","en":"London"},
  "Barselona": {"uz":"Barselona","ru":"Барселона","en":"Barcelona"},
  "Madrid": {"uz":"Madrid","ru":"Мадрид","en":"Madrid"},
  "Amsterdam": {"uz":"Amsterdam","ru":"Амстердам","en":"Amsterdam"},
  "Vena": {"uz":"Vena","ru":"Вена","en":"Vienna"},
  "Praga": {"uz":"Praga","ru":"Прага","en":"Prague"},
  "Budapesht": {"uz":"Budapesht","ru":"Будапешт","en":"Budapest"},
  "Lissabon": {"uz":"Lissabon","ru":"Лиссабон","en":"Lisbon"},
  "Afina": {"uz":"Afina","ru":"Афины","en":"Athens"},
  "Seul": {"uz":"Seul","ru":"Сеул","en":"Seoul"},
  "Nyu-York": {"uz":"Nyu-York","ru":"Нью-Йорк","en":"New York"},
  "Phuket": {"uz":"Phuket","ru":"Пхукет","en":"Phuket"},
  "Kuala-Lumpur": {"uz":"Kuala-Lumpur","ru":"Куала-Лумпур","en":"Kuala Lumpur"},
  "Xanoy": {"uz":"Xanoy","ru":"Ханой","en":"Hanoi"},
  "Danang": {"uz":"Danang","ru":"Дананг","en":"Da Nang"},
  "Xoshimin": {"uz":"Xoshimin","ru":"Хошимин","en":"Ho Chi Minh City"},
  "Kioto": {"uz":"Kioto","ru":"Киото","en":"Kyoto"},
  "Toshkent": {"uz":"Toshkent","ru":"Ташкент","en":"Tashkent"},
  "Samarqand": {"uz":"Samarqand","ru":"Самарканд","en":"Samarkand"},
  "Buxoro": {"uz":"Buxoro","ru":"Бухара","en":"Bukhara"},
  "Economy": {"uz":"Iqtisod","ru":"Эконом","en":"Economy"},
  "Business": {"uz":"Biznes","ru":"Бизнес","en":"Business"},
  "Birlashgan Arab Amirliklari": { uz: "Birlashgan Arab Amirliklari", ru: "Объединённые Арабские Эмираты", en: "United Arab Emirates" },
  Turkiya: { uz: "Turkiya", ru: "Турция", en: "Turkey" },
  Indoneziya: { uz: "Indoneziya", ru: "Индонезия", en: "Indonesia" },
  Gretsiya: { uz: "Gretsiya", ru: "Греция", en: "Greece" },
  Tailand: { uz: "Tailand", ru: "Таиланд", en: "Thailand" },
  Maldiv: { uz: "Maldiv", ru: "Мальдивы", en: "Maldives" },
  Fransiya: { uz: "Fransiya", ru: "Франция", en: "France" },
  Yaponiya: { uz: "Yaponiya", ru: "Япония", en: "Japan" },
  "Maldiv orollari": { uz: "Maldiv orollari", ru: "Мальдивы", en: "Maldives" },
  Parij: { uz: "Parij", ru: "Париж", en: "Paris" },
  Tokio: { uz: "Tokio", ru: "Токио", en: "Tokyo" },
  "Shahar sayohati": { uz: "Shahar sayohati", ru: "Городской тур", en: "City tour" },
  "Madaniy sayohat": { uz: "Madaniy sayohat", ru: "Культурное путешествие", en: "Cultural trip" },
  "Dam olish": { uz: "Dam olish", ru: "Отдых", en: "Leisure" },
  "Top tanlov": { uz: "Top tanlov", ru: "Топ выбор", en: "Top pick" },
  Mashhur: { uz: "Mashhur", ru: "Популярное", en: "Popular" },
  "Ajoyib manzil": { uz: "Ajoyib manzil", ru: "Отличное место", en: "Great place" },
  "Yangi yo‘nalish": { uz: "Yangi yo‘nalish", ru: "Новое направление", en: "New destination" },
  "Avia turlar": { uz: "Avia turlar", ru: "Авиатуры", en: "Flight tours" },
  Mehmonxonalar: { uz: "Mehmonxonalar", ru: "Отели", en: "Hotels" },
  Transferlar: { uz: "Transferlar", ru: "Трансферы", en: "Transfers" },
  "Dam olish turlari": { uz: "Dam olish turlari", ru: "Туры для отдыха", en: "Leisure tours" },
  "Ekstremal turlar": { uz: "Ekstremal turlar", ru: "Экстремальные туры", en: "Adventure tours" },
  Kruizlar: { uz: "Kruizlar", ru: "Круизы", en: "Cruises" },
  Ekskursiyalar: { uz: "Ekskursiyalar", ru: "Экскурсии", en: "Excursions" },
  Barchasi: { uz: "Barchasi", ru: "Все", en: "All" },
};

const descriptions: Record<string, Trio> = {
  "dubai-detail-page": {
    uz: "Dubayning zamonaviy osmono‘par binolari, hashamatli mehmonxonalari va unutilmas sayohatlari bilan tanishing.",
    ru: "Познакомьтесь с современными небоскрёбами Дубая, роскошными отелями и незабываемыми путешествиями.",
    en: "Discover Dubai’s modern skyscrapers, luxury hotels, and unforgettable journeys.",
  },
  "istanbul-detail-page": {
    uz: "Istanbulning tarixiy masjidlari, Bosfor manzaralari va boy madaniyati bilan tanishing.",
    ru: "Познакомьтесь с историческими мечетями Стамбула, видами Босфора и богатой культурой.",
    en: "Explore Istanbul’s historic mosques, Bosphorus views, and rich culture.",
  },
  "bali-detail-page": {
    uz: "Bali orolining tropik tabiatidan, go‘zal plyajlaridan va betakror dam olish maskanlaridan zavqlaning.",
    ru: "Насладитесь тропической природой Бали, прекрасными пляжами и местами для отдыха.",
    en: "Enjoy Bali’s tropical nature, beautiful beaches, and distinctive places to unwind.",
  },
  "santorini-detail-page": {
    uz: "Santorinining oq uylar, moviy gumbazlar va dengiz ustidagi quyosh botishi bilan mashhur manzaralarini kashf eting.",
    ru: "Откройте белые дома Санторини, синие купола и закаты над морем.",
    en: "Discover Santorini’s white houses, blue domes, and sunsets over the sea.",
  },
  "tayland-detail-page": {
    uz: "Bangkokning qadimiy ibodatxonalari, rang-barang bozorlari va zamonaviy hayoti bilan tanishing.",
    ru: "Познакомьтесь с древними храмами Бангкока, яркими рынками и современной жизнью.",
    en: "Discover Bangkok’s ancient temples, colorful markets, and modern life.",
  },
  "maldives-detail-page": {
    uz: "Moviy okean, oq qumli plyajlar va suv ustidagi hashamatli villalarda unutilmas dam oling.",
    ru: "Незабываемый отдых среди синего океана, белых пляжей и вилл над водой.",
    en: "Unwind among a blue ocean, white-sand beaches, and luxury villas over the water.",
  },
  "paris-detail-page": {
    uz: "Eyfel minorasi, tarixiy ko‘chalar, muzeylar va Parijning betakror muhitini his eting.",
    ru: "Почувствуйте Эйфелеву башню, исторические улицы, музеи и неповторимую атмосферу Парижа.",
    en: "Feel the Eiffel Tower, historic streets, museums, and the unique atmosphere of Paris.",
  },
  "tokyo-detail-page": {
    uz: "Tokioning zamonaviy texnologiyalari, yapon madaniyati va ajoyib manzaralarini kashf eting.",
    ru: "Откройте современные технологии Токио, японскую культуру и прекрасные виды.",
    en: "Discover Tokyo’s modern technology, Japanese culture, and remarkable views.",
  },
};

const faqText: Record<string, { question: Trio; answer: Trio }> = {
  "find-travel": {
    question: {
      uz: "Sayohatni qanday topish va tanlash mumkin?",
      ru: "Как найти и выбрать путешествие?",
      en: "How can I find and choose a trip?",
    },
    answer: {
      uz: "Yo‘nalishlar sahifasida mamlakat yoki tur nomi bo‘yicha qidiring. Filtrlar yordamida mos variantlarni ko‘ring, so‘ng tur sahifasidagi tavsif, muddat va namunaviy narxni solishtiring. Mavjudlikni tasdiqlash xizmati hozircha ulanmagan.",
      ru: "На странице направлений ищите по стране или названию тура. С помощью фильтров посмотрите подходящие варианты, затем сравните описание, срок и примерную цену на странице тура. Сервис подтверждения наличия пока не подключён.",
      en: "On the destinations page, search by country or tour name. Use the filters to compare options, then review the description, duration, and sample price on the tour page. Availability confirmation is not connected yet.",
    },
  },
  "book-pay": {
    question: {
      uz: "Bron qilish va to‘lov qanday amalga oshiriladi?",
      ru: "Как проходят бронирование и оплата?",
      en: "How do booking and payment work?",
    },
    answer: {
      uz: "Hozirgi saytda tur va narx ma’lumotlari tanishish uchun berilgan. Haqiqiy bron yaratish va onlayn to‘lov qilish funksiyalari hali mavjud emas. To‘lov ma’lumotlarini bu sahifadagi shaklga kiritmang.",
      ru: "На сайте сведения о турах и ценах даны для ознакомления. Создать настоящее бронирование и оплатить онлайн пока нельзя. Не вводите платёжные данные в формы на этой странице.",
      en: "Tour and price details on this site are for browsing only. Creating a real booking and paying online are not available yet. Do not enter payment details into the forms on this page.",
    },
  },
  "change-cancel": {
    question: {
      uz: "Bronni o‘zgartirish yoki bekor qilish mumkinmi?",
      ru: "Можно ли изменить или отменить бронь?",
      en: "Can a booking be changed or cancelled?",
    },
    answer: {
      uz: "Namoyish versiyasidagi bronlar namunaviy yozuvlar bo‘lib, ularni o‘zgartirish yoki bekor qilish amali ishlamaydi. Haqiqiy bronlar uchun shartlar va tartib xizmat ishga tushgach alohida ko‘rsatiladi.",
      ru: "Брони в демонстрационной версии — это примеры, их нельзя изменить или отменить. Условия настоящих броней будут показаны отдельно, когда сервис заработает.",
      en: "Bookings in this demo are sample records and cannot be changed or cancelled. Terms for real bookings will be shown separately once the service is available.",
    },
  },
  "flights-transfer": {
    question: {
      uz: "Parvoz va transfer haqida ma’lumotni qayerdan olaman?",
      ru: "Где узнать о перелёте и трансфере?",
      en: "Where can I find flight and transfer details?",
    },
    answer: {
      uz: "Tur sahifasidagi tavsif bilan tanishing. Parvoz jadvali, chipta va transfer tarkibi hozircha tasdiqlanmaydi; ularni bron tarkibiga kiritilgan deb hisoblamang.",
      ru: "Ознакомьтесь с описанием на странице тура. Расписание рейсов, билеты и состав трансфера пока не подтверждаются; не считайте их включёнными в бронь.",
      en: "Read the description on the tour page. Flight schedules, tickets, and transfer details are not confirmed yet and should not be treated as part of a booking.",
    },
  },
  hotel: {
    question: {
      uz: "Mehmonxona va joylashuvni qanday tekshiraman?",
      ru: "Как проверить отель и размещение?",
      en: "How do I check the hotel and stay?",
    },
    answer: {
      uz: "Yo‘nalish sahifalaridagi ma’lumotlar tanishish uchun mo‘ljallangan. Namoyish bronlarida ko‘rsatilgan mehmonxona va ovqatlanish tafsilotlari ham namunaviy. Yakuniy tur tarkibi va mavjudlik hali tasdiqlanmaydi.",
      ru: "Сведения на страницах направлений даны для ознакомления. Отель и питание в демонстрационных бронях тоже примерные. Итоговый состав тура и наличие пока не подтверждаются.",
      en: "Information on destination pages is for browsing. Hotel and meal details in demo bookings are samples too. The final tour contents and availability are not confirmed yet.",
    },
  },
  documents: {
    question: {
      uz: "Viza va sayohat hujjatlari qanday aniqlanadi?",
      ru: "Как определяются виза и документы для поездки?",
      en: "How are visas and travel documents determined?",
    },
    answer: {
      uz: "Pasport, viza va kirish talablarini boriladigan mamlakatning rasmiy manbalari orqali tekshiring. Talablar fuqarolikka va safar sanasiga bog‘liq bo‘lishi mumkin; bu saytdagi umumiy ma’lumotlarni rasmiy tasdiq deb qabul qilmang.",
      ru: "Проверяйте паспорт, визу и правила въезда по официальным источникам страны поездки. Требования могут зависеть от гражданства и даты. Общие сведения на этом сайте не являются официальным подтверждением.",
      en: "Check passport, visa, and entry rules through the destination country’s official sources. Requirements can depend on citizenship and travel dates. General information on this site is not an official confirmation.",
    },
  },
  special: {
    question: {
      uz: "Maxsus takliflar va bolalar narxlari bormi?",
      ru: "Есть ли специальные предложения и детские цены?",
      en: "Are there special offers and children’s prices?",
    },
    answer: {
      uz: "Maxsus takliflar sahifasidagi turlarni ko‘rishingiz mumkin. Bolalar uchun alohida narx yoki qo‘shimcha xizmatlar hozircha tasdiqlanmagan; ko‘rsatilgan narxlar namunaviydir.",
      ru: "Туры можно посмотреть на странице специальных предложений. Отдельная цена для детей и дополнительные услуги пока не подтверждены; указанные цены примерные.",
      en: "You can browse tours on the special offers page. A separate children’s price and extra services are not confirmed yet; the prices shown are samples.",
    },
  },
  support: {
    question: {
      uz: "Savolim ro‘yxatda bo‘lmasa, qanday yordam olaman?",
      ru: "Что делать, если моего вопроса нет в списке?",
      en: "What if my question is not in the list?",
    },
    answer: {
      uz: "Savolingizga mos javob topilmasa, bu sahifadagi murojaat shaklini ko‘rishingiz mumkin. Hozircha shakl yuborilmaydi, tasdiqlangan telefon, email yoki chat kanali ham e’lon qilinmagan. Aloqa ma’lumotlari mavjud bo‘lganda shu sahifada ko‘rsatiladi.",
      ru: "Если подходящего ответа нет, можно посмотреть форму обращения на этой странице. Форма пока не отправляется, подтверждённые телефон, email или чат не объявлены. Контакты появятся здесь, когда будут доступны.",
      en: "If you cannot find an answer, you can review the contact form on this page. The form is not sent yet, and no confirmed phone, email, or chat channel has been published. Contact details will appear here when they are available.",
    },
  },
};

const messageText: Record<string, { title: Trio; preview: Trio; body: Trio }> = {
  "demo-message-1": {
    title: { uz: "Dubai safari haqidagi eslatma", ru: "Напоминание о сафари в Дубае", en: "Reminder about the Dubai safari" },
    preview: { uz: "Namunaviy bron tafsilotlarini safardan oldin ko‘rib chiqing.", ru: "Посмотрите примерные детали брони перед поездкой.", en: "Review the sample booking details before the trip." },
    body: { uz: "Dubai safari uchun namunaviy bron ma’lumotlari sahifada mavjud. Sayohat sanasi va ishtirokchilar sonini tekshirishingiz mumkin. Ushbu xabar ko‘rgazmali; aviachipta, mehmonxona yoki transfer tasdiqlanganini bildirmaydi.", ru: "Примерные данные брони на сафари в Дубае есть на странице. Можно проверить дату поездки и число участников. Это демонстрационное сообщение: оно не подтверждает авиабилет, отель или трансфер.", en: "Sample booking details for the Dubai safari are on the page. You can check the travel date and number of travelers. This message is a demo and does not confirm a flight, hotel, or transfer." },
  },
  "demo-message-2": {
    title: { uz: "Maldiv orollarini kashf eting", ru: "Откройте для себя Мальдивы", en: "Discover the Maldives" },
    preview: { uz: "Dam olish yo‘nalishi haqidagi namunaviy taklifni ko‘ring.", ru: "Посмотрите примерное предложение для отдыха.", en: "See a sample leisure offer." },
    body: { uz: "Maldiv orollari haqidagi sayohat sahifasida tur tavsifi, davomiyligi va loyihadagi narx bilan tanishishingiz mumkin. Bu maxsus chegirma yoki mavjud joylar haqidagi haqiqiy taklif emas.", ru: "На странице путешествия на Мальдивы можно посмотреть описание, длительность и цену в проекте. Это не настоящее предложение со скидкой или свободными местами.", en: "The Maldives trip page shows the description, duration, and project price. This is not a real discount or availability offer." },
  },
  "demo-message-3": {
    title: { uz: "Istanbul yo‘nalishi haqida", ru: "О направлении Стамбул", en: "About the Istanbul destination" },
    preview: { uz: "Istanbulning madaniy sayohat sahifasi bilan tanishing.", ru: "Познакомьтесь со страницей культурного путешествия в Стамбул.", en: "Browse the cultural trip page for Istanbul." },
    body: { uz: "Istanbul yo‘nalishi haqida ko‘proq ma’lumot olish uchun tur sahifasini oching. Bu xabar sayohat yangiliklari ko‘rinishidagi namuna bo‘lib, reyslar jadvali yoki bron holatini bildirmaydi.", ru: "Откройте страницу тура, чтобы узнать больше о Стамбуле. Это пример новости о путешествии: он не сообщает расписание рейсов или статус брони.", en: "Open the tour page to learn more about Istanbul. This is a sample travel news item and does not report flight schedules or booking status." },
  },
  "demo-message-4": {
    title: { uz: "Bron ma’lumotlarini ko‘rish", ru: "Посмотреть данные брони", en: "View booking details" },
    preview: { uz: "Bali safari bo‘yicha namuna yozuvini ko‘rib chiqing.", ru: "Посмотрите примерную запись о сафари на Бали.", en: "Review the sample Bali safari record." },
    body: { uz: "Bali safari bilan bog‘liq namunaviy bron yozuvi bronlar sahifasida ko‘rsatilgan. U yerda sana, sayohatchilar soni va namuna holatini ko‘rishingiz mumkin. Haqiqiy bron yoki to‘lov bajarilmagan.", ru: "Примерная запись брони на сафари Бали показана на странице броней. Там можно увидеть дату, число путешественников и примерный статус. Настоящая бронь или оплата не выполнялись.", en: "A sample Bali safari booking is shown on the bookings page. You can see the date, number of travelers, and sample status. No real booking or payment was made." },
  },
  "demo-message-5": {
    title: { uz: "Xabarlar bo‘limiga xush kelibsiz", ru: "Добро пожаловать в раздел сообщений", en: "Welcome to messages" },
    preview: { uz: "Bildirishnomalar bilan ishlash imkoniyatlarini ko‘ring.", ru: "Посмотрите, как работать с уведомлениями.", en: "See how notifications work." },
    body: { uz: "Bu bo‘limda namunaviy xabarlarni qidirish, toifalar bo‘yicha saralash, o‘qilgan deb belgilash va lokal o‘chirish mumkin. O‘zgarishlar faqat shu brauzer xotirasida saqlanadi; haqiqiy xabarlar yuborilmaydi.", ru: "В этом разделе можно искать примеры сообщений, сортировать по категориям, отмечать прочитанными и удалять локально. Изменения хранятся только в этом браузере; настоящие сообщения не отправляются.", en: "In this section you can search sample messages, filter by category, mark them as read, and delete them locally. Changes stay in this browser only; no real messages are sent." },
  },
  "demo-message-6": {
    title: { uz: "Parij bo‘ylab sayohat g‘oyasi", ru: "Идея путешествия по Парижу", en: "A Paris trip idea" },
    preview: { uz: "Parij turining tavsifi va narxini ko‘rib chiqing.", ru: "Посмотрите описание и цену тура в Париж.", en: "Review the Paris tour description and price." },
    body: { uz: "Parij tur sahifasida yo‘nalish va davomiylik haqida ma’lumot bor. Bu xabar shunchaki sayohat g‘oyasi: chegirma, joy bandligi yoki xizmat kafolati sifatida qabul qilinmasin.", ru: "На странице тура в Париж есть сведения о направлении и длительности. Это лишь идея поездки: не воспринимайте её как скидку, наличие мест или гарантию услуги.", en: "The Paris tour page includes the destination and duration. This is only a trip idea and is not a discount, availability notice, or service guarantee." },
  },
  "demo-message-7": {
    title: { uz: "Sayohat sanalarini eslab qo‘ying", ru: "Запомните даты поездки", en: "Keep the travel dates in mind" },
    preview: { uz: "Dubai uchun namuna safar sanalari bronlar sahifasida.", ru: "Примерные даты поездки в Дубай — на странице броней.", en: "Sample Dubai travel dates are on the bookings page." },
    body: { uz: "Dubai bo‘yicha namuna safar sanalari bronlar sahifasida ko‘rsatilgan. Reja tuzishda shu namunaviy yozuvdan foydalanishingiz mumkin. Haqiqiy jo‘nash, hujjat yoki joylashuv tasdiqlanmagan.", ru: "Примерные даты поездки в Дубай показаны на странице броней. При планировании можно опираться на эту демонстрационную запись. Реальный выезд, документы или размещение не подтверждены.", en: "Sample Dubai travel dates are shown on the bookings page. You can use this demo record while planning. No real departure, documents, or stay has been confirmed." },
  },
};

export function phrase(lang: Lang, value: string) {
  return phraseMap[value]?.[lang] ?? value;
}

export function formatDuration(duration: string, lang: Lang) {
  const match = duration.match(/^(\d+) kun \/ (\d+) tun$/);
  if (!match) return duration;
  if (lang === "ru") return `${match[1]} дн. / ${match[2]} н.`;
  if (lang === "en") return `${match[1]} days / ${match[2]} nights`;
  return duration;
}

export function localizeTour(tour: Tour, lang: Lang): Tour {
  return {
    ...tour,
    name: tour.nameTranslations?.[lang] ?? phrase(lang, tour.name),
    country: phrase(lang, tour.country),
    category: phrase(lang, tour.category),
    badge: tour.badge ? phrase(lang, tour.badge) : undefined,
    duration: formatDuration(tour.duration, lang),
    description: tour.descriptionTranslations?.[lang] ?? (lang === "uz" ? tour.description : descriptions[tour.slug]?.[lang] ?? tour.description),
  };
}

export function tourSearchText(tour: Tour) {
  const langs: Lang[] = ["uz", "ru", "en"];
  return langs.map((lang) => {
    const item = localizeTour(tour, lang);
    return `${item.name} ${item.country} ${item.category} ${item.description}`;
  }).join(" ");
}

export function localizeFaq(faq: Faq, lang: Lang): Faq {
  if (faq.translations?.[lang]) return { ...faq, ...faq.translations[lang] };
  const text = faqText[faq.id];
  if (!text) return faq;
  return { ...faq, question: text.question[lang], answer: text.answer[lang] };
}

export function localizedFaqs(lang: Lang) {
  return faqs.map((faq) => localizeFaq(faq, lang));
}

export function localizeMessage(message: TravelMessage, lang: Lang): TravelMessage {
  const text = messageText[message.id];
  if (!text) return message;
  return { ...message, title: text.title[lang], preview: text.preview[lang], body: text.body[lang] };
}
