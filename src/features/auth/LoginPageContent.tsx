"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, X } from "lucide-react";

import { useDemoAuth } from "@/context/DemoAuthContext";
import AuthTravelCarousel from "@/features/auth/AuthTravelCarousel";
import BrandLogo from "@/features/header/BrandLogo";
import ThemeToggle from "@/features/header/ThemeToggle";

type FormValues = {
  email: string;
  password: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.email.trim()) {
    errors.email = "Email manzilingizni kiriting.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "To‘g‘ri email manzilini kiriting.";
  }

  if (!values.password) errors.password = "Parolni kiriting.";

  return errors;
}

export default function LoginPageContent() {
  const router = useRouter();
  const { signIn } = useDemoAuth();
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
    const nextErrors = validate(values);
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
    "h-[50px] w-full rounded-lg border border-[var(--line)] bg-[var(--input)] pl-11 pr-4 text-[14px] text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--line-gold)] focus:ring-1 focus:ring-[var(--line-gold)]";
  const labelClass = "mb-2 block text-[13px] font-semibold text-[var(--foreground)]";
  const iconClass = "pointer-events-none absolute left-4 top-[17px] text-[var(--accent)]";

  return (
    <main className="grid h-screen grid-cols-2 overflow-hidden">
      <AuthTravelCarousel />

      <section className="flex h-full min-h-0 flex-col overflow-y-auto border-l border-[var(--line-soft)] bg-[var(--surface-raised)] px-[clamp(50px,5vw,100px)] py-6 text-[var(--foreground)]">
        <div className="flex items-center justify-between">
          <BrandLogo />
          <ThemeToggle />
        </div>

        <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col justify-center py-5">
          <div className="mb-6">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.28em] text-[var(--accent)]">
              LUXURY TRAVEL
            </p>
            <h1 className="font-serif text-[clamp(38px,3.1vw,52px)] leading-tight tracking-[-0.025em]">
              Xush kelibsiz!
            </h1>
            <p className="mt-2 text-[14px] leading-6 text-[var(--muted)]">
              Akkauntingizga kirish uchun ma’lumotlaringizni kiriting.
            </p>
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
                  className={inputClass}
                />
              </div>
              {errors.email && <p id="login-email-error" className="mt-1.5 text-[12px] text-[var(--booking-error)]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="login-password" className={labelClass}>Parol</label>
              <div className="relative">
                <LockKeyhole size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  placeholder="Parolingizni kiriting"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                  className={`${inputClass} !pr-12`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Parolni yashirish" : "Parolni ko‘rsatish"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((shown) => !shown)}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {errors.password && <p id="login-password-error" className="mt-1.5 text-[12px] text-[var(--booking-error)]">{errors.password}</p>}
              <p className="mt-1.5 text-[11px] leading-4 text-[var(--muted)]">Demo rejimida parol tekshirilmaydi.</p>
            </div>

            <div className="flex items-start justify-between gap-4 text-[13px]">
              <div>
                <label className="flex cursor-pointer items-center gap-2 text-[var(--foreground)]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                    aria-describedby="login-remember-note"
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  Meni eslab qol
                </label>
                <p id="login-remember-note" className="mt-1 text-[11px] leading-4 text-[var(--muted)]">
                  Bu belgi demo kirishga ta’sir qilmaydi.
                </p>
              </div>
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowRecoveryInfo((shown) => !shown)}
                  aria-expanded={showRecoveryInfo}
                  aria-controls="login-recovery-info"
                  className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline"
                >
                  Parolni unutdingizmi?
                </button>
                {showRecoveryInfo && (
                  <div id="login-recovery-info" role="status" className="absolute right-0 top-full z-30 mt-2 w-[290px] rounded-lg border border-[var(--line-gold)] bg-[var(--surface)] p-3 pr-9 text-[12px] leading-5 text-[var(--foreground)] shadow-xl">
                    Parolni tiklash funksiyasi hozircha mavjud emas.
                    <button
                      type="button"
                      aria-label="Xabarni yopish"
                      onClick={() => setShowRecoveryInfo(false)}
                      className="absolute right-2 top-2 text-[var(--muted)] hover:text-[var(--accent)]"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="gold-button flex h-[52px] w-full items-center justify-center gap-2 rounded-lg text-[14px] font-bold text-[#24190c]">
              Kirish <ArrowRight size={18} aria-hidden="true" />
            </button>
            {loginError && (
              <p role="alert" className="rounded-lg border border-[var(--line-gold)] bg-[var(--surface-highlight)] px-4 py-3 text-[13px] leading-5 text-[var(--foreground)]">
                {loginError === "missing" ? "Demo profil topilmadi. " : "Email demo profildagi manzilga mos emas. "}
                {loginError === "missing" && <Link href="/register" className="font-semibold text-[var(--accent)] underline-offset-4 hover:underline">Ro‘yxatdan o‘tish</Link>}
              </p>
            )}
          </form>

          <p className="mt-5 text-center text-[13px] text-[var(--muted)]">
            Akkauntingiz yo‘qmi?{" "}
            <Link href="/register" className="font-bold text-[var(--accent)] underline-offset-4 hover:underline">
              Ro‘yxatdan o‘tish
            </Link>
          </p>
        </div>

        <p className="text-center text-[11px] tracking-wide text-[var(--muted)]">
          Luxury Travel · Demo kirish
        </p>
      </section>
    </main>
  );
}
