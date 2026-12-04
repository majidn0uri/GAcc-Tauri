import type { SessionUser } from "@/types/auth";

const KEY = "gacc.session.v2";
const REMEMBER_KEY = "gacc.session.remember";

function storage(remember: boolean): Storage | null {
  try {
    return remember ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

/** خواندن نشست — اول localStorage (مرا به خاطر بسپار)، بعد sessionStorage. */
export function readSession(): SessionUser | null {
  for (const s of [safe(() => window.localStorage), safe(() => window.sessionStorage)]) {
    if (!s) continue;
    try {
      const raw = s.getItem(KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as SessionUser;
      if (parsed && typeof parsed.username === "string") return parsed;
    } catch {
      /* نشست خراب — نادیده بگیر */
    }
  }
  return null;
}

export function writeSession(user: SessionUser): void {
  const s = storage(user.remember);
  try {
    s?.setItem(KEY, JSON.stringify(user));
    s?.setItem(REMEMBER_KEY, user.remember ? "1" : "0");
  } catch {
    /* فضای ذخیره‌سازی پر یا مسدود */
  }
}

export function clearSession(): void {
  for (const s of [safe(() => window.localStorage), safe(() => window.sessionStorage)]) {
    try {
      s?.removeItem(KEY);
      s?.removeItem(REMEMBER_KEY);
    } catch {
      /* بی‌اثر */
    }
  }
}

function safe(getter: () => Storage): Storage | null {
  try {
    return getter();
  } catch {
    return null;
  }
}
