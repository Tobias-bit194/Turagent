"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";

import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import AuthTravelCarousel from "@/features/auth/AuthTravelCarousel";
import BrandLogo from "@/features/header/BrandLogo";
import ThemeToggle from "@/features/header/ThemeToggle";
import LanguageToggle from "@/features/header/LanguageToggle";
import { txt, type Lang } from "@/i18n/text";

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
};

function validate(values: FormValues, lang: Lang): FormErrors {
  const errors: FormErrors = {};

  if (!values.firstName.trim()) errors.firstName = txt(lang, "Ismingizni kiriting.", "Введите имя.", "Enter your first name.");
  if (!values.lastName.trim()) errors.lastName = txt(lang, "Familiyangizni kiriting.", "Введите фамилию.", "Enter your last name.");

  if (!values.email.trim()) {
    errors.email = txt(lang, "Email manzilingizni kiriting.", "Введите адрес email.", "Enter your email address.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = txt(lang, "To‘g‘ri email manzilini kiriting.", "Введите корректный email.", "Enter a valid email address.");
  }

  if (!values.password) {
    errors.password = txt(lang, "Parolni kiriting.", "Введите пароль.", "Enter a password.");
  } else if (values.password.length < 8) {
    errors.password = txt(lang, "Parol kamida 8 ta belgidan iborat bo‘lishi kerak.", "Пароль должен содержать не меньше 8 символов.", "The password must be at least 8 characters.");
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = txt(lang, "Parolni tasdiqlang.", "Подтвердите пароль.", "Confirm the password.");
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = txt(lang, "Parollar bir xil emas.", "Пароли не совпадают.", "The passwords do not match.");
  }

  return errors;
}

export default function RegisterPageContent() {
  const router = useRouter();
  const { register } = useDemoAuth();
  const lang = useLang();
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "password" ? { confirmPassword: undefined } : {}),
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values, lang);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    register({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      phone: "",
    });
    router.push("/profile");
  }

  const inputClass =
    "auth-field h-[50px] w-full rounded-lg border bg-[var(--input)] pl-11 pr-4 text-[16px] text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted)]";
  const labelClass = "mb-2 block text-[15px] font-semibold text-[var(--foreground)]";
  const iconClass = "pointer-events-none absolute left-4 top-[17px] text-[var(--accent)]";

  return (
    <main className="customer-auth cp-auth grid h-screen grid-cols-2 overflow-hidden">
      <div className="relative h-full overflow-hidden">
        <AuthTravelCarousel />
        <div className="absolute left-8 top-8 z-30 drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]">
          <BrandLogo />
        </div>
      </div>

      <section className="cp-auth-form flex h-full min-h-0 flex-col overflow-y-auto border-l border-[var(--line-soft)] bg-[var(--surface-raised)] px-[clamp(50px,5vw,100px)] py-6 text-[var(--foreground)]">
        <div className="mx-auto my-auto w-full max-w-[520px] py-4">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h1 className="font-serif text-[clamp(38px,3.1vw,52px)] leading-none tracking-[-0.025em]">
              {txt(lang, "Ro‘yxatdan o‘tish", "Регистрация", "Register")}
            </h1>
            <div className="flex shrink-0 items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>

          <form noValidate autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="register-first-name" className={labelClass}>{txt(lang, "Ism", "Имя", "First name")}</label>
                <div className="relative">
                  <UserRound size={17} aria-hidden="true" className={iconClass} />
                  <input
                    id="register-first-name"
                    type="text"
                    value={values.firstName}
                    onChange={(event) => updateField("firstName", event.target.value)}
                    placeholder={txt(lang, "Ismingiz", "Ваше имя", "Your first name")}
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={errors.firstName ? "register-first-name-error" : undefined}
                    className={`cp-input ${inputClass}`}
                  />
                </div>
                {errors.firstName && <p id="register-first-name-error" className="mt-1.5 text-[14px] text-[var(--booking-error)]">{errors.firstName}</p>}
              </div>
              <div>
                <label htmlFor="register-last-name" className={labelClass}>{txt(lang, "Familiya", "Фамилия", "Last name")}</label>
                <div className="relative">
                  <UserRound size={17} aria-hidden="true" className={iconClass} />
                  <input
                    id="register-last-name"
                    type="text"
                    value={values.lastName}
                    onChange={(event) => updateField("lastName", event.target.value)}
                    placeholder={txt(lang, "Familiyangiz", "Ваша фамилия", "Your last name")}
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby={errors.lastName ? "register-last-name-error" : undefined}
                    className={`cp-input ${inputClass}`}
                  />
                </div>
                {errors.lastName && <p id="register-last-name-error" className="mt-1.5 text-[14px] text-[var(--booking-error)]">{errors.lastName}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className={labelClass}>Email</label>
              <div className="relative">
                <Mail size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="register-email"
                  type="email"
                  inputMode="email"
                  value={values.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="email@namuna.uz"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "register-email-error" : undefined}
                  className={`cp-input ${inputClass}`}
                />
              </div>
              {errors.email && <p id="register-email-error" className="mt-1.5 text-[14px] text-[var(--booking-error)]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="register-password" className={labelClass}>{txt(lang, "Parol", "Пароль", "Password")}</label>
              <div className="relative">
                <LockKeyhole size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={values.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  placeholder={txt(lang, "Kamida 8 ta belgi", "Не меньше 8 символов", "At least 8 characters")}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "register-password-error" : undefined}
                  className={`cp-input ${`${inputClass} !pr-12`}`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? txt(lang, "Parolni yashirish", "Скрыть пароль", "Hide password") : txt(lang, "Parolni ko‘rsatish", "Показать пароль", "Show password")}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((shown) => !shown)}
                  className="cp-action absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {errors.password && <p id="register-password-error" className="mt-1.5 text-[14px] text-[var(--booking-error)]">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="register-confirm-password" className={labelClass}>{txt(lang, "Parolni tasdiqlash", "Подтверждение пароля", "Confirm password")}</label>
              <div className="relative">
                <LockKeyhole size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="register-confirm-password"
                  type={showConfirmation ? "text" : "password"}
                  autoComplete="new-password"
                  value={values.confirmPassword}
                  onChange={(event) => updateField("confirmPassword", event.target.value)}
                  placeholder={txt(lang, "Parolni qayta kiriting", "Повторите пароль", "Enter the password again")}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? "register-confirm-password-error" : undefined}
                  className={`cp-input ${`${inputClass} !pr-12`}`}
                />
                <button
                  type="button"
                  aria-label={showConfirmation ? txt(lang, "Tasdiqlash parolini yashirish", "Скрыть подтверждение пароля", "Hide password confirmation") : txt(lang, "Tasdiqlash parolini ko‘rsatish", "Показать подтверждение пароля", "Show password confirmation")}
                  aria-pressed={showConfirmation}
                  onClick={() => setShowConfirmation((shown) => !shown)}
                  className="cp-action absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  {showConfirmation ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {errors.confirmPassword && <p id="register-confirm-password-error" className="mt-1.5 text-[14px] text-[var(--booking-error)]">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" className="cp-action gold-button flex h-[52px] w-full items-center justify-center gap-2 rounded-lg text-[16px] font-bold text-white">
              {txt(lang, "Ro‘yxatdan o‘tish", "Зарегистрироваться", "Register")} <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-center text-[15px] text-[var(--muted)]">
            {txt(lang, "Akkauntingiz bormi?", "Уже есть аккаунт?", "Already have an account?")}{" "}
            <Link href="/login" className="font-bold text-[var(--accent)] underline-offset-4 hover:underline">
              {txt(lang, "Kirish", "Войти", "Sign in")}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
