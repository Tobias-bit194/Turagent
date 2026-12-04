"use client";

import { customerText } from "@/i18n/customer";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, X } from "lucide-react";

import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import AuthTravelCarousel from "@/features/auth/AuthTravelCarousel";
import BrandLogo from "@/features/header/BrandLogo";
import ThemeToggle from "@/features/header/ThemeToggle";
import LanguageToggle from "@/features/header/LanguageToggle";
import { txt, type Lang } from "@/i18n/text";

type FormValues = {
  email: string;
  password: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

function validate(values: FormValues, lang: Lang): FormErrors {
  const errors: FormErrors = {};

  if (!values.email.trim()) {
    errors.email = txt(lang, "Email manzilingizni kiriting.", "Введите адрес email.", "Enter your email address.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = txt(lang, "To‘g‘ri email manzilini kiriting.", "Введите корректный email.", "Enter a valid email address.");
  }

  if (!values.password) errors.password = txt(lang, "Parolni kiriting.", "Введите пароль.", "Enter a password.");

  return errors;
}

export default function LoginPageContent() {
  const router = useRouter();
  const { signIn } = useDemoAuth();
  const lang = useLang();
  const [values, setValues] = useState<FormValues>({ email: "", password: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showRecoveryInfo, setShowRecoveryInfo] = useState(false);
  const [loginError, setLoginError] = useState<"missing" | "mismatch" | null>(null);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setLoginError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate(values, lang);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setLoginError(null);
      return;
    }
    const result = signIn(values.email);
    if (result === "ok") router.push("/profile");
    else setLoginError(result);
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
              {txt(lang, "Xush kelibsiz!", "Добро пожаловать!", "Welcome!")}
            </h1>
            <div className="flex shrink-0 items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>

          <form noValidate autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className={labelClass}>Email</label>
              <div className="relative">
                <Mail size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="login-email"
                  type="email"
                  inputMode="email"
                  value={values.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="email@namuna.uz"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "login-email-error" : undefined}
                  className={`cp-input ${inputClass}`}
                />
              </div>
              {errors.email && <p id="login-email-error" className="mt-1.5 text-[14px] text-[var(--booking-error)]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="login-password" className={labelClass}>{txt(lang, "Parol", "Пароль", "Password")}</label>
              <div className="relative">
                <LockKeyhole size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  placeholder={txt(lang, "Parolingizni kiriting", "Введите пароль", "Enter your password")}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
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
              {errors.password && <p id="login-password-error" className="mt-1.5 text-[14px] text-[var(--booking-error)]">{errors.password}</p>}
            </div>

            <div className="flex items-start justify-between gap-4 text-[15px]">
              <div>
                <label className="flex cursor-pointer items-center gap-2 text-[var(--foreground)]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    className="cp-checkbox h-4 w-4 accent-[var(--accent)]"
                  />
                  {txt(lang, "Meni eslab qol", "Запомнить меня", "Remember me")}
                </label>
              </div>
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowRecoveryInfo((shown) => !shown)}
                  aria-expanded={showRecoveryInfo}
                  aria-controls="login-recovery-info"
                  className="cp-action font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
                >
                  {txt(lang, "Parolni unutdingizmi?", "Забыли пароль?", "Forgot password?")}
                </button>
                {showRecoveryInfo && (
                  <div id="login-recovery-info" role="status" className="cp-panel absolute right-0 top-full z-30 mt-2 w-[290px] rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] p-3 pr-9 text-[14px] leading-5 text-[var(--foreground)] shadow-xl">

                    {customerText(lang, "Parolni tiklash funksiyasi hozircha mavjud emas.")}
                    <button
                      type="button"
                      aria-label={customerText(lang, "Xabarni yopish")}
                      onClick={() => setShowRecoveryInfo(false)}
                      className="cp-action absolute right-2 top-2 text-[var(--muted)] hover:text-[var(--accent)]"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="cp-action gold-button flex h-[52px] w-full items-center justify-center gap-2 rounded-lg text-[16px] font-bold text-white">
              {txt(lang, "Kirish", "Войти", "Sign in")} <ArrowRight size={18} aria-hidden="true" />
            </button>
            {loginError && (
              <p role="alert" className="rounded-lg border border-[var(--line-gold)] bg-[var(--surface-highlight)] px-4 py-3 text-[15px] leading-5 text-[var(--foreground)]">
                {customerText(lang, loginError === "missing" ? "Demo profil topilmadi. " : "Email demo profildagi manzilga mos emas. ")}
                {loginError === "missing" && <Link href="/register" className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline">{customerText(lang, "Ro‘yxatdan o‘tish")}</Link>}
              </p>
            )}
          </form>

          <p className="mt-5 text-center text-[15px] text-[var(--muted)]">
            {txt(lang, "Akkauntingiz yo‘qmi?", "Нет аккаунта?", "No account?")}{" "}
            <Link href="/register" className="font-bold text-[var(--accent)] underline-offset-4 hover:underline">
              {txt(lang, "Ro‘yxatdan o‘tish", "Регистрация", "Register")}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
