"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";

import { useDemoAuth } from "@/context/DemoAuthContext";
import AuthTravelCarousel from "@/features/auth/AuthTravelCarousel";
import BrandLogo from "@/features/header/BrandLogo";
import ThemeToggle from "@/features/header/ThemeToggle";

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

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (!values.firstName.trim()) errors.firstName = "Ismingizni kiriting.";
  if (!values.lastName.trim()) errors.lastName = "Familiyangizni kiriting.";

  if (!values.email.trim()) {
    errors.email = "Email manzilingizni kiriting.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "To‘g‘ri email manzilini kiriting.";
  }

  if (!values.password) {
    errors.password = "Parolni kiriting.";
  } else if (values.password.length < 8) {
    errors.password = "Parol kamida 8 ta belgidan iborat bo‘lishi kerak.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Parolni tasdiqlang.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Parollar bir xil emas.";
  }

  return errors;
}

export default function RegisterPageContent() {
  const router = useRouter();
  const { register } = useDemoAuth();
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
    const nextErrors = validate(values);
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
          <div className="mb-5">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.28em] text-[var(--accent)]">
              Luxury Travel
            </p>
            <h1 className="font-serif text-[clamp(38px,3.1vw,52px)] leading-tight tracking-[-0.025em]">
              Ro‘yxatdan o‘tish
            </h1>
            <p className="mt-2 text-[14px] leading-6 text-[var(--muted)]">
              Luxury Travel olamiga xush kelibsiz. Quyidagi maydonlarni to‘ldiring.
            </p>
          </div>

          <form noValidate autoComplete="off" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="register-first-name" className={labelClass}>Ism</label>
                <div className="relative">
                  <UserRound size={17} aria-hidden="true" className={iconClass} />
                  <input
                    id="register-first-name"
                    type="text"
                    value={values.firstName}
                    onChange={(event) => updateField("firstName", event.target.value)}
                    placeholder="Ismingiz"
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={errors.firstName ? "register-first-name-error" : undefined}
                    className={inputClass}
                  />
                </div>
                {errors.firstName && <p id="register-first-name-error" className="mt-1.5 text-[12px] text-[var(--booking-error)]">{errors.firstName}</p>}
              </div>
              <div>
                <label htmlFor="register-last-name" className={labelClass}>Familiya</label>
                <div className="relative">
                  <UserRound size={17} aria-hidden="true" className={iconClass} />
                  <input
                    id="register-last-name"
                    type="text"
                    value={values.lastName}
                    onChange={(event) => updateField("lastName", event.target.value)}
                    placeholder="Familiyangiz"
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby={errors.lastName ? "register-last-name-error" : undefined}
                    className={inputClass}
                  />
                </div>
                {errors.lastName && <p id="register-last-name-error" className="mt-1.5 text-[12px] text-[var(--booking-error)]">{errors.lastName}</p>}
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
                  className={inputClass}
                />
              </div>
              {errors.email && <p id="register-email-error" className="mt-1.5 text-[12px] text-[var(--booking-error)]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="register-password" className={labelClass}>Parol</label>
              <div className="relative">
                <LockKeyhole size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={values.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  placeholder="Kamida 8 ta belgi"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "register-password-error" : undefined}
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
              {errors.password && <p id="register-password-error" className="mt-1.5 text-[12px] text-[var(--booking-error)]">{errors.password}</p>}
            </div>

            <div>
              <label htmlFor="register-confirm-password" className={labelClass}>Parolni tasdiqlash</label>
              <div className="relative">
                <LockKeyhole size={17} aria-hidden="true" className={iconClass} />
                <input
                  id="register-confirm-password"
                  type={showConfirmation ? "text" : "password"}
                  autoComplete="new-password"
                  value={values.confirmPassword}
                  onChange={(event) => updateField("confirmPassword", event.target.value)}
                  placeholder="Parolni qayta kiriting"
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={errors.confirmPassword ? "register-confirm-password-error" : undefined}
                  className={`${inputClass} !pr-12`}
                />
                <button
                  type="button"
                  aria-label={showConfirmation ? "Tasdiqlash parolini yashirish" : "Tasdiqlash parolini ko‘rsatish"}
                  aria-pressed={showConfirmation}
                  onClick={() => setShowConfirmation((shown) => !shown)}
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center text-[var(--muted)] hover:text-[var(--accent)]"
                >
                  {showConfirmation ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                </button>
              </div>
              {errors.confirmPassword && <p id="register-confirm-password-error" className="mt-1.5 text-[12px] text-[var(--booking-error)]">{errors.confirmPassword}</p>}
            </div>

            <button type="submit" className="gold-button flex h-[52px] w-full items-center justify-center gap-2 rounded-lg text-[14px] font-bold text-[#24190c]">
              Ro‘yxatdan o‘tish <ArrowRight size={18} aria-hidden="true" />
            </button>
          </form>

          <p className="mt-5 text-center text-[13px] text-[var(--muted)]">
            Akkauntingiz bormi?{" "}
            <Link href="/login" className="font-bold text-[var(--accent)] underline-offset-4 hover:underline">
              Kirish
            </Link>
          </p>
        </div>

        <p className="text-center text-[11px] tracking-wide text-[var(--muted)]">
          Luxury Travel · Demo ro‘yxatdan o‘tish
        </p>
      </section>
    </main>
  );
}
