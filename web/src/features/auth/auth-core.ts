/**
 * منطق ورود — پورت مستقیم GAcc.Auth (نسخهٔ .NET) به TypeScript.
 * اعتبارسنجی، کپچای چهاررقمی، قفل موقت پس از ۵ تلاش ناموفق و پیام‌های فارسی یک‌جا.
 */
import type {
  LoginErrorCode,
  LoginFieldError,
  LoginOutcome,
  LoginValidation
} from "@/types/auth";
import { toLatinDigits } from "@/lib/persian";

/* ------------------------------------------------------------------ پیام‌ها */
export const LoginMessages: Record<LoginErrorCode, string> = {
  UsernameRequired: "نام کاربری را وارد کنید.",
  UsernameTooShort: "نام کاربری باید حداقل ۳ نویسه باشد.",
  UsernameInvalidChars:
    "نام کاربری فقط می‌تواند شامل حروف لاتین، رقم، نقطه، خط تیره و زیرخط باشد.",
  PasswordRequired: "رمز عبور را وارد کنید.",
  PasswordTooShort: "رمز عبور باید حداقل ۸ نویسه باشد.",
  CaptchaRequired: "کد امنیتی را وارد کنید.",
  CaptchaWrong: "کد امنیتی درست نیست."
};

export const LOCKED_OUT_MESSAGE =
  "به دلیل تلاش‌های ناموفق، ورود موقتاً قفل شده است. چند لحظه بعد دوباره تلاش کنید.";
export const INVALID_CREDENTIALS_MESSAGE = "نام کاربری یا رمز عبور درست نیست.";

export const MAX_ATTEMPTS = 5;
export const LOCKOUT_SECONDS = 60;
const MIN_USERNAME = 3;
const MIN_PASSWORD = 8;
const USERNAME_PATTERN = /^[A-Za-z0-9._-]+$/;

/* ------------------------------------------------------------------ اعتبارسنجی */
export function validateLogin(
  username: string | null | undefined,
  password: string | null | undefined,
  captcha: string | null | undefined,
  expectedCaptcha: string | null
): LoginValidation {
  const errors: LoginFieldError[] = [];
  const user = (username ?? "").trim();

  if (user.length === 0) {
    errors.push({ field: "username", code: "UsernameRequired", message: LoginMessages.UsernameRequired });
  } else if (user.length < MIN_USERNAME) {
    errors.push({ field: "username", code: "UsernameTooShort", message: LoginMessages.UsernameTooShort });
  } else if (!USERNAME_PATTERN.test(user)) {
    errors.push({
      field: "username",
      code: "UsernameInvalidChars",
      message: LoginMessages.UsernameInvalidChars
    });
  }

  const pass = password ?? "";
  if (pass.length === 0) {
    errors.push({ field: "password", code: "PasswordRequired", message: LoginMessages.PasswordRequired });
  } else if (pass.length < MIN_PASSWORD) {
    errors.push({ field: "password", code: "PasswordTooShort", message: LoginMessages.PasswordTooShort });
  }

  if (expectedCaptcha !== null) {
    const code = toLatinDigits((captcha ?? "").trim());
    if (code.length === 0) {
      errors.push({ field: "captcha", code: "CaptchaRequired", message: LoginMessages.CaptchaRequired });
    } else if (code !== expectedCaptcha) {
      errors.push({ field: "captcha", code: "CaptchaWrong", message: LoginMessages.CaptchaWrong });
    }
  }

  return { isValid: errors.length === 0, errors };
}

export function errorOf(validation: LoginValidation, field: LoginFieldError["field"]): LoginFieldError | undefined {
  return validation.errors.find((e) => e.field === field);
}

/* ------------------------------------------------------------------ کپچا */
export function newCaptcha(): string {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return String(1000 + (buf[0] % 9000));
}

export function captchaMatches(input: string | null | undefined, code: string): boolean {
  return toLatinDigits((input ?? "").trim()) === code;
}

/* ------------------------------------------------------------------ نمونهٔ سرویس ورود
 * یادداشت امنیتیِ نسخهٔ اصلی حفظ شده: این کاربران نمونه‌اند و برای تولید
 * باید با سرور احراز هویت واقعی (ASP.NET Core Identity یا OIDC) جایگزین شوند.
 */
const DEMO_USERS: Record<string, { password: string; displayName: string; role: "مدیر سامانه" | "حسابدار ارشد" | "کارشناس بودجه" }> = {
  admin: { password: "GAcc@1405!", displayName: "مدیر سامانه", role: "مدیر سامانه" },
  hesabdar: { password: "Hesab@1405!", displayName: "حسابدار ارشد", role: "حسابدار ارشد" },
  bodjeh: { password: "Bodjeh@1405!", displayName: "کارشناس بودجه", role: "کارشناس بودجه" }
};

interface Attempt {
  failures: number;
  lockedUntil: number;
}

const attempts = new Map<string, Attempt>();

export function demoSignIn(username: string | null | undefined, password: string | null | undefined): LoginOutcome {
  const user = (username ?? "").trim();
  const key = user.length === 0 ? "«خالی»" : user.toLowerCase();
  const now = Date.now();
  const known = attempts.get(key);

  if (known && known.lockedUntil > now) {
    const seconds = Math.ceil((known.lockedUntil - now) / 1000);
    return { status: "LockedOut", remainingAttempts: 0, message: `${LOCKED_OUT_MESSAGE} (${seconds} ثانیه)` };
  }

  const record = DEMO_USERS[key];
  if (record && record.password === (password ?? "")) {
    attempts.delete(key);
    return { status: "Success", remainingAttempts: MAX_ATTEMPTS, message: null };
  }

  const failures = (known?.failures ?? 0) + 1;
  if (failures >= MAX_ATTEMPTS) {
    attempts.set(key, { failures, lockedUntil: now + LOCKOUT_SECONDS * 1000 });
    return {
      status: "LockedOut",
      remainingAttempts: 0,
      message: `${LOCKED_OUT_MESSAGE} (${LOCKOUT_SECONDS} ثانیه)`
    };
  }

  attempts.set(key, { failures, lockedUntil: 0 });
  return {
    status: "InvalidCredentials",
    remainingAttempts: MAX_ATTEMPTS - failures,
    message: INVALID_CREDENTIALS_MESSAGE
  };
}

export function demoProfile(username: string) {
  const record = DEMO_USERS[username.trim().toLowerCase()];
  if (!record) return null;
  return { displayName: record.displayName, role: record.role };
}

/** حساب‌های نمونه برای نمایش در صفحهٔ ورود (فقط حالت دمو). */
export const DEMO_HINTS = [
  { username: "admin", password: "GAcc@1405!" },
  { username: "hesabdar", password: "Hesab@1405!" }
];
