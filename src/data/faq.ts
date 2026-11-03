import type { Faq } from "@/types/faq";

export const faqs: Faq[] = [
  {
    id: "find-travel",
    category: "general",
    question: "Sayohatni qanday topish va tanlash mumkin?",
    answer: "Yo‘nalishlar sahifasida mamlakat yoki tur nomi bo‘yicha qidiring. Filtrlar yordamida mos variantlarni ko‘ring, so‘ng tur sahifasidagi tavsif, muddat va namunaviy narxni solishtiring. Mavjudlikni tasdiqlash xizmati hozircha ulanmagan.",
  },
  {
    id: "book-pay",
    category: "booking",
    question: "Bron qilish va to‘lov qanday amalga oshiriladi?",
    answer: "Hozirgi saytda tur va narx ma’lumotlari tanishish uchun berilgan. Haqiqiy bron yaratish va onlayn to‘lov qilish funksiyalari hali mavjud emas. To‘lov ma’lumotlarini bu sahifadagi shaklga kiritmang.",
  },
  {
    id: "change-cancel",
    category: "changes",
    question: "Bronni o‘zgartirish yoki bekor qilish mumkinmi?",
    answer: "Namoyish versiyasidagi bronlar namunaviy yozuvlar bo‘lib, ularni o‘zgartirish yoki bekor qilish amali ishlamaydi. Haqiqiy bronlar uchun shartlar va tartib xizmat ishga tushgach alohida ko‘rsatiladi.",
  },
  {
    id: "flights-transfer",
    category: "flights",
    question: "Parvoz va transfer haqida ma’lumotni qayerdan olaman?",
    answer: "Tur sahifasidagi tavsif bilan tanishing. Parvoz jadvali, chipta va transfer tarkibi hozircha tasdiqlanmaydi; ularni bron tarkibiga kiritilgan deb hisoblamang.",
  },
  {
    id: "hotel",
    category: "hotels",
    question: "Mehmonxona va joylashuvni qanday tekshiraman?",
    answer: "Yo‘nalish sahifalaridagi ma’lumotlar tanishish uchun mo‘ljallangan. Namoyish bronlarida ko‘rsatilgan mehmonxona va ovqatlanish tafsilotlari ham namunaviy. Yakuniy tur tarkibi va mavjudlik hali tasdiqlanmaydi.",
  },
  {
    id: "documents",
    category: "documents",
    question: "Viza va sayohat hujjatlari qanday aniqlanadi?",
    answer: "Pasport, viza va kirish talablarini boriladigan mamlakatning rasmiy manbalari orqali tekshiring. Talablar fuqarolikka va safar sanasiga bog‘liq bo‘lishi mumkin; bu saytdagi umumiy ma’lumotlarni rasmiy tasdiq deb qabul qilmang.",
  },
  {
    id: "special",
    category: "special",
    question: "Maxsus takliflar va bolalar narxlari bormi?",
    answer: "Maxsus takliflar sahifasidagi turlarni ko‘rishingiz mumkin. Bolalar uchun alohida narx yoki qo‘shimcha xizmatlar hozircha tasdiqlanmagan; ko‘rsatilgan narxlar namunaviydir.",
  },
  {
    id: "support",
    category: "technical",
    question: "Savolim ro‘yxatda bo‘lmasa, qanday yordam olaman?",
    answer: "Savolingizga mos javob topilmasa, bu sahifadagi murojaat shaklini ko‘rishingiz mumkin. Hozircha shakl yuborilmaydi, tasdiqlangan telefon, email yoki chat kanali ham e’lon qilinmagan. Aloqa ma’lumotlari mavjud bo‘lganda shu sahifada ko‘rsatiladi.",
  },
];
