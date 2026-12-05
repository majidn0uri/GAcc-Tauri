import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertTriangle, ArrowLeft, Eye, EyeOff, Lock, RefreshCw, ShieldCheck, User, Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, PageTitle } from "@/components/ui/misc";
import { IconTip } from "@/components/ui/tooltip";
import {
  DEMO_HINTS, captchaMatches, demoProfile, demoSignIn, errorOf, newCaptcha, validateLogin
} from "@/features/auth/auth-core";
import { formatJalali, toPersianDigits } from "@/lib/persian";
import { useSession } from "@/stores/session-store";
import { cn } from "@/lib/utils";
import type { LoginValidation } from "@/types/auth";

const EMPTY_VALIDATION: LoginValidation = { isValid: true, errors: [] };

/** صفحهٔ ورود — بازنویسی Login.razor با Tailwind + Radix + Lucide. */
export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const setUser = useSession((s) => s.setUser);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaCode, setCaptchaCode] = useState(newCaptcha);
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [validation, setValidation] = useState<LoginValidation>(EMPTY_VALIDATION);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  const next = params.get("next") ?? "/";
  const usernameError = errorOf(validation, "username");
  const passwordError = errorOf(validation, "password");
  const captchaError = errorOf(validation, "captcha");

  const today = useMemo(() => formatJalali(), []);

  function refreshCaptcha() {
    setCaptchaCode(newCaptcha());
    setCaptchaInput("");
    setValidation((v) => ({
      ...v,
      errors: v.errors.filter((e) => e.field !== "captcha")
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setFormMessage(null);

    const check = validateLogin(username, password, null, null); // فقط قواعد فیلد
    if (!check.isValid) {
      setValidation(check);
      return;
    }
    if (!captchaMatches(captchaInput, captchaCode)) {
      setValidation({
        isValid: false,
        errors: [
          { field: "captcha", code: "CaptchaWrong", message: "کد امنیتی درست نیست." }
        ]
      });
      return;
    }

    setBusy(true);
    await new Promise((r) => setTimeout(r, 550)); // شبیه‌سازی رفت‌وبرگشت شبکه
    const outcome = demoSignIn(username, password);
    setBusy(false);

    if (outcome.status === "Success") {
      const profile = demoProfile(username);
      setUser({
        username: username.trim().toLowerCase(),
        displayName: profile?.displayName ?? username.trim(),
        role: profile?.role ?? "کارشناس بودجه",
        signedInAt: new Date().toISOString(),
        remember
      });
      navigate(next, { replace: true });
      return;
    }

    setFormMessage(outcome.message);
    refreshCaptcha();
  }

  function guestSignIn() {
    navigate("/forms/BGT-AGR-01?guest=1", { replace: true });
  }

  function fillDemo(u: string, p: string) {
    setUsername(u);
    setPassword(p);
    setValidation(EMPTY_VALIDATION);
    setFormMessage(null);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <PageTitle>ورود به سامانه</PageTitle>

      {/* نوار بالای صفحهٔ ورود */}
      <header className="flex h-[46px] flex-none items-center gap-2 border-b border-line bg-cream/85 px-4 backdrop-blur">
        <span className="grid h-5.5 w-5.5 place-items-center rounded-md bg-forest text-2xs font-bold text-lime">
          ح
        </span>
        <span className="text-xs font-medium text-ink-soft">سامانهٔ حسابداری سازمانی</span>
        <span className="flex-1" />
        <button
          onClick={guestSignIn}
          className="rounded-md px-2 py-1 text-xs font-bold text-forest transition-colors hover:bg-mint"
        >
          ورود بدون حساب
        </button>
        <a href="mailto:support@g-acc.ir" className="rounded-md px-2 py-1 text-xs text-muted transition-colors hover:bg-mint hover:text-forest">
          پشتیبانی
        </a>
      </header>

      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-10 px-4 py-10 lg:grid-cols-[minmax(0,420px)_1fr]">
        {/* کارت ورود */}
        <section
          aria-labelledby="login-title"
          className="zone-card mx-auto w-full max-w-[420px] p-6 animate-slide-up"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-forest text-lg font-bold text-lime shadow-card">
              ح
            </span>
            <div>
              <h1 id="login-title" className="text-lg font-bold text-ink">
                ورود به سامانه
              </h1>
              <p className="text-2xs text-muted">حساب سازمانی خود را وارد کنید</p>
            </div>
          </div>

          {formMessage && (
            <div className="mb-4">
              <Alert tone="danger">
                <AlertTriangle className="mt-1 h-4 w-4 flex-none" />
                <span>{formMessage}</span>
              </Alert>
            </div>
          )}

          <form onSubmit={submit} noValidate className="space-y-4">
            <div>
              <label htmlFor="username" className="field-label">
                نام کاربری <span className="req">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
                <Input
                  id="username"
                  dir="ltr"
                  className="pr-9 text-left"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  spellCheck={false}
                  disabled={busy}
                  invalid={!!usernameError}
                  aria-describedby={usernameError ? "username-error" : undefined}
                />
              </div>
              {usernameError && (
                <p id="username-error" role="alert" className="mt-1 text-2xs font-medium text-danger">
                  ✕ {usernameError.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="field-label">
                رمز عبور <span className="req">*</span>
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
                <Input
                  id="password"
                  dir="ltr"
                  type={showPassword ? "text" : "password"}
                  className={cn("pl-10 pr-9 text-left")}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={busy}
                  invalid={!!passwordError}
                  aria-describedby={passwordError ? "password-error" : undefined}
                />
                <IconTip label={showPassword ? "پنهان‌کردن رمز" : "نمایش رمز"}>
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "پنهان‌کردن رمز" : "نمایش رمز"}
                    aria-pressed={showPassword}
                    className="absolute left-1.5 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-mint hover:text-ink"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </IconTip>
              </div>
              {passwordError && (
                <p id="password-error" role="alert" className="mt-1 text-2xs font-medium text-danger">
                  ✕ {passwordError.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="captcha" className="field-label">
                کد امنیتی <span className="req">*</span>
              </label>
              <div className="flex items-center gap-2">
                <Input
                  id="captcha"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={4}
                  className="w-24 text-center tracking-[0.4em]"
                  value={captchaInput}
                  onChange={(e) => setCaptchaInput(e.target.value)}
                  placeholder="----"
                  autoComplete="off"
                  disabled={busy}
                  invalid={!!captchaError}
                  aria-describedby={captchaError ? "captcha-error" : "captcha-hint"}
                />
                <span
                  aria-label="کد امنیتی نمایشی"
                  className="select-none rounded-lg border border-line bg-mint/70 px-4 py-1.5 text-lg font-bold tracking-[0.45em] text-forest [text-shadow:1px_1px_0_hsl(var(--sage)/0.7)]"
                >
                  {toPersianDigits(captchaCode)}
                </span>
                <IconTip label="کد امنیتی تازه">
                  <Button variant="secondary" size="icon" onClick={refreshCaptcha} aria-label="کد امنیتی تازه" disabled={busy}>
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                </IconTip>
              </div>
              {captchaError ? (
                <p id="captcha-error" role="alert" className="mt-1 text-2xs font-medium text-danger">
                  ✕ {captchaError.message}
                </p>
              ) : (
                <p id="captcha-hint" className="mt-1 text-2xs text-muted">
                  چهار رقم داخل کادر را وارد کنید؛ با ⟳ کد تازه بگیرید.
                </p>
              )}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex cursor-pointer items-center gap-1.5 text-ink-soft">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-3.5 w-3.5 accent-forest"
                />
                مرا به خاطر بسپار
              </label>
              <a href="#forgot" className="text-muted hover:text-forest">
                رمز را فراموش کرده‌ام
              </a>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  در حال ورود…
                </>
              ) : (
                <>
                  ورود به سامانه
                  <ArrowLeft className="h-4 w-4" />
                </>
              )}
            </Button>

            <div className="relative py-1 text-center">
              <span className="relative z-10 bg-cream px-2 text-2xs text-muted">یا</span>
              <span className="absolute inset-x-0 top-1/2 h-px bg-line" aria-hidden="true" />
            </div>

            <Button type="button" variant="secondary" className="w-full" disabled title="نیازمند پیکربندی OpenID Connect سازمان">
              <ShieldCheck className="h-4 w-4" />
              ورود با حساب سازمانی (SSO)
            </Button>
          </form>

          <div className="mt-5 rounded-lg border border-dashed border-line bg-mint/40 p-2.5">
            <p className="mb-1.5 text-2xs font-bold text-forest">حساب‌های نمونهٔ نسخهٔ ۲ (فقط دمو)</p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_HINTS.map((hint) => (
                <button
                  key={hint.username}
                  onClick={() => fillDemo(hint.username, hint.password)}
                  className="rounded-md border border-line bg-cream px-2 py-1 text-2xs text-ink-soft transition-colors hover:border-forest/40 hover:text-forest"
                  dir="ltr"
                >
                  {hint.username} / {hint.password}
                </button>
              ))}
            </div>
          </div>

          <footer className="mt-5 flex items-center justify-between text-2xs text-muted">
            <span className="num">نسخهٔ ۲٫۰ · {today}</span>
            <span>
              پشتیبانی: <span className="num" dir="ltr">۰۲۱-۳۳۹۹۰۰۰۰</span>
            </span>
          </footer>
        </section>

        {/* پنل تصویری */}
        <aside aria-hidden="true" className="relative hidden lg:block">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-forest to-forest-deep p-10 text-lime-soft shadow-card">
            <svg className="absolute -left-10 -top-10 opacity-25" width="340" height="380" viewBox="0 0 360 420" fill="none">
              <path d="M20 420V190C20 100 92 28 180 28s160 72 160 162v230" stroke="currentColor" strokeWidth="2" />
              <path d="M60 420V196c0-66 54-120 120-120s120 54 120 120v224" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 8" />
              <circle cx="180" cy="120" r="26" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <span className="relative inline-block rounded-full border border-lime/30 px-3 py-1 text-2xs font-medium">
              GAcc · کیت UI/UX حسابداری
            </span>
            <h2 className="relative mt-6 text-2xl font-bold leading-relaxed">
              یک سامانه، سه تجربهٔ یکسان
            </h2>
            <p className="relative mt-3 max-w-md text-sm leading-7 text-lime-soft/85">
              همان قواعد و همان فرم‌ها در رومیزی، وب و موبایل — با یک زبان، یک طراحی و یک منبع
              حقیقت. هستهٔ Rust روی ویندوز و PWA روی وب، هر دو از همین پوستهٔ React تغذیه می‌شوند.
            </p>
            <ul className="relative mt-8 grid grid-cols-3 gap-3 text-center">
              {[
                { n: "۸", l: "فرم سازمانی" },
                { n: "۲", l: "واحد" },
                { n: "۹", l: "پالت رنگی" }
              ].map((s) => (
                <li key={s.l} className="rounded-2xl bg-white/10 px-2 py-3 backdrop-blur-sm">
                  <span className="block text-2xl font-bold text-lime">{s.n}</span>
                  <span className="mt-0.5 block text-2xs text-lime-soft/75">{s.l}</span>
                </li>
              ))}
            </ul>
            <div className="relative mt-8 flex items-center justify-between text-2xs text-lime-soft/70">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                دسترسی امن از هر مکان
              </span>
              <span className="num">۱۴۰۵</span>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
