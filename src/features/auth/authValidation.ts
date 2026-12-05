import { txt, type Lang } from "@/i18n/text";

const messages = {
  emailRequired: ["Email manzilingizni kiriting.", "Введите адрес электронной почты.", "Enter your email address."],
  emailInvalid: ["To‘g‘ri email manzilini kiriting.", "Введите корректный адрес электронной почты.", "Enter a valid email address."],
  passwordRequired: ["Parolni kiriting.", "Введите пароль.", "Enter a password."],
  passwordShort: ["Parol kamida 8 ta belgidan iborat bo‘lishi kerak.", "Пароль должен содержать не меньше 8 символов.", "The password must be at least 8 characters."],
  confirmationRequired: ["Parolni tasdiqlang.", "Подтвердите пароль.", "Confirm the password."],
  passwordsDiffer: ["Parollar bir xil emas.", "Пароли не совпадают.", "The passwords do not match."],
  firstNameRequired: ["Ismingizni kiriting.", "Введите имя.", "Enter your first name."],
  lastNameRequired: ["Familiyangizni kiriting.", "Введите фамилию.", "Enter your last name."],
} satisfies Record<string, [string, string, string]>;

export type AuthError = keyof typeof messages;

export function validateEmail(email: string): AuthError | undefined {
  const value = email.trim();
  if (!value) return "emailRequired";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "emailInvalid";
}

export function authErrorText(lang: Lang, error?: AuthError) {
  return error ? txt(lang, ...messages[error]) : undefined;
}
