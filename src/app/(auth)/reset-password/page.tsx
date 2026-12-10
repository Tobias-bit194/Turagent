import MobileAuthHeader from "@/features/auth/MobileAuthHeader";
import LanguageToggle from "@/features/header/LanguageToggle";
import ThemeToggle from "@/features/header/ThemeToggle";
import ResetPassword from "@/features/auth/ResetPassword";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <main className="customer-auth mobile-reset-password"><MobileAuthHeader /><div className="mobile-reset-tools"><LanguageToggle /><ThemeToggle /></div><div className="auth-form-content mx-auto max-w-lg p-8"><ResetPassword token={typeof token === "string" ? token : ""} /></div></main>;
}
