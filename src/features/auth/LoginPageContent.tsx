"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { api } from "@/services/api/backend";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { useDemoAuth } from "@/context/DemoAuthContext";
import { useLang } from "@/context/LanguageContext";
import { customerText } from "@/i18n/customer";
import { txt } from "@/i18n/text";
import { AuthEmailField, AuthPasswordField } from "./AuthField";
import { validateEmail, type AuthError } from "./authValidation";

type LoginErrors = { email?: AuthError; password?: AuthError };

const rememberedEmailKey = "luxury-travel-remembered-demo-email";

function readRememberedEmail() {
  try {
    return localStorage.getItem(rememberedEmailKey) ?? "";
  } catch {
    return "";
  }
}

function subscribeToRememberedEmail(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export default function LoginPageContent() {
  const router = useRouter();
  const { signIn } = useDemoAuth();
  const lang = useLang();
  const savedEmail = useSyncExternalStore(subscribeToRememberedEmail, readRememberedEmail, () => "");
  const [emailInput, setEmailInput] = useState<string>();
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [rememberChoice, setRememberChoice] = useState<boolean>();
  const [showRecoveryInfo, setShowRecoveryInfo] = useState(false);
  const [loginError, setLoginError] = useState<"mismatch" | "error" | null>(null)
  const [busy, setBusy] = useState(false);
  const [recoveryStatus, setRecoveryStatus] = useState("");;
  const email = emailInput ?? savedEmail;
  const rememberMe = rememberChoice ?? Boolean(savedEmail);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const nextErrors: LoginErrors = {
      email: validateEmail(email),
      password: password ? undefined : "passwordRequired",
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      setLoginError(null);
      return;
    }

    setBusy(true);
    const result = await signIn(email, password, rememberMe);
    setBusy(false);
    if (result !== "ok") {
      setLoginError(result);
      return;
    }

    try {
      if (rememberMe) localStorage.setItem(rememberedEmailKey, email.trim());
      else localStorage.removeItem(rememberedEmailKey);
    } catch {
      // Remembered email is optional.
    }
    router.push("/profile");
  }

  return (
    <>
      <h1 tabIndex={-1}>{txt(lang, "Xush kelibsiz!", "Добро пожаловать!", "Welcome!")}</h1>
      <form noValidate autoComplete="off" onSubmit={handleSubmit} className="auth-fields">
        <AuthEmailField
          id="login-email"
          value={email}
          onChange={(value) => {
            setEmailInput(value);
            setErrors((current) => ({ ...current, email: undefined }));
            setLoginError(null);
          }}
          error={errors.email}
        />
        <AuthPasswordField
          id="login-password"
          label={txt(lang, "Parol", "Пароль", "Password")}
          placeholder={txt(lang, "Parolingizni kiriting", "Введите пароль", "Enter your password")}
          value={password}
          onChange={(value) => {
            setPassword(value);
            setErrors((current) => ({ ...current, password: undefined }));
            setLoginError(null);
          }}
          error={errors.password}
        />
        <div className="auth-login-options">
          <label className="auth-remember">
            <input type="checkbox" className="cp-checkbox" checked={rememberMe} onChange={(event) => setRememberChoice(event.target.checked)} />
            {txt(lang, "Meni eslab qol", "Запомнить меня", "Remember me")}
          </label>
          <button
            type="button"
            className="auth-text-link"
            onClick={() => setShowRecoveryInfo((shown) => !shown)}
            aria-expanded={showRecoveryInfo}
            aria-controls={showRecoveryInfo ? "login-recovery-info" : undefined}
          >
            {txt(lang, "Parolni unutdingizmi?", "Забыли пароль?", "Forgot password?")}
          </button>
        </div>
        {showRecoveryInfo && (
          <div className="auth-message" id="login-recovery-info" role="status">
            {recoveryStatus || <button type="button" className="auth-text-link" onClick={async () => {
              if (validateEmail(email)) { setErrors({ email: validateEmail(email) }); return; }
              try { await api("auth/forgot-password", "POST", { email }); setRecoveryStatus(txt(lang, "Agar hisob mavjud bo‘lsa, emailni tekshiring.", "Если аккаунт существует, проверьте почту.", "If the account exists, check your email.")); }
              catch { setRecoveryStatus(txt(lang, "Parolni tiklash xizmati mavjud emas.", "Сервис восстановления недоступен.", "Password recovery is unavailable.")); }
            }}>{txt(lang, "Tiklash havolasini so‘rash", "Запросить ссылку", "Request reset link")}</button>}
            <button
              type="button"
              className="auth-message-close"
              aria-label={customerText(lang, "Xabarni yopish")}
              onClick={() => setShowRecoveryInfo(false)}
            >
              <X size={17} aria-hidden="true" />
            </button>
          </div>
        )}
        <button type="submit" disabled={busy} className="gold-button auth-submit">
          {txt(lang, "Kirish", "Войти", "Sign in")} <ArrowRight size={18} aria-hidden="true" />
        </button>
        {loginError && (
          <p className="auth-message" role="alert">
            {loginError === "mismatch" ? txt(lang, "Email yoki parol noto‘g‘ri.", "Неверный email или пароль.", "Invalid email or password.") : txt(lang, "Kirish xizmati mavjud emas.", "Сервис входа недоступен.", "Sign-in is unavailable.")}
          </p>
        )}
      </form>
      <p className="auth-form-switch">
        {txt(lang, "Akkauntingiz yo‘qmi?", "Нет аккаунта?", "No account?")}{" "}
        <Link href="/register" className="auth-text-link">{customerText(lang, "Ro‘yxatdan o‘tish")}</Link>
      </p>
    </>
  );
}
