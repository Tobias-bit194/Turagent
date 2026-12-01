export type Lang = "uz" | "ru" | "en";

export const LANGUAGE_KEY = "luxury-travel-lang";

export const languageOptions: { id: Lang; label: string }[] = [
  { id: "uz", label: "O‘zbekcha" },
  { id: "ru", label: "Русский" },
  { id: "en", label: "English" },
];

export function isLang(value: string | null): value is Lang {
  return value === "uz" || value === "ru" || value === "en";
}

export function txt(lang: Lang, uz: string, ru: string, en: string) {
  if (lang === "ru") return ru;
  if (lang === "en") return en;
  return uz;
}

export function htmlLang(lang: Lang) {
  return lang;
}

export function peopleCount(lang: Lang, count: number) {
  if (lang === "en") return count === 1 ? "1 person" : `${count} people`;
  if (lang === "ru") {
    const mod10 = count % 10;
    const mod100 = count % 100;
    const word = mod10 === 1 && mod100 !== 11 ? "человек" : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? "человека" : "человек";
    return `${count} ${word}`;
  }
  return `${count} kishi`;
}
