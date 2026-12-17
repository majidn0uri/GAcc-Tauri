// راهنمای فایل: پنل مدیر سایت — آینهٔ دقیق Components/Pages/AdminSite.razor.
// همان رمز، همان ۹ پالت، همان دو اسلایدر و همان ۸ ردیف بخش‌ها؛ همان CSS مشترک.
// ذخیره از مسیر /api/site/settings عبور می‌کند (پروکسی ویت → سایت .NET)، چون
// نوشتن فایل فقط کارِ سرور است و مرورگر به فایل دسترسی ندارد.

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Glyph } from "../components/Glyph";
import { PALETTE_KEYS, applyTheme } from "../theme";
import type { HomeSection, ShopData, SiteTheme } from "../data";

const PALETTE_NAMES: Record<string, string> = {
  forest: "جنگلی",
  olive: "زیتونی",
  sunrise: "آفتابی",
  aftercare: "آبی آرام",
  spectra: "اسپکترا",
  retro: "یشمی نئون",
  binder: "خاکستری مسی",
  moss: "خزه‌ای",
  berry: "توت‌فرنگی",
};

const SWATCHES: Record<string, [string, string, string]> = {
  forest: ["#fcfaf5", "#d3f078", "#114d3e"],
  olive: ["#ffffff", "#c9e08c", "#4e6a18"],
  sunrise: ["#ffffff", "#fac95a", "#a35f07"],
  aftercare: ["#ffffff", "#a8d8e2", "#2f6f7d"],
  spectra: ["#ffffff", "#a3a7f6", "#474a9e"],
  retro: ["#fbfcfc", "#1bd488", "#055b65"],
  binder: ["#fdfdfd", "#d2b0a8", "#845c58"],
  moss: ["#fbfcf9", "#cfe08a", "#566f64"],
  berry: ["#ffffff", "#f3a6c0", "#8a3556"],
};

const SECTION_NAMES: Record<string, string> = {
  special: "تخفیف ویژه",
  deals: "پیشنهاد امروز",
  best: "پرفروش‌ترین‌ها",
  hot: "داغ‌ترین‌های امروز",
  "banners-a": "دو بنر (نیم‌ارتفاع)",
  "banners-b": "سه بنر",
  "banners-c": "دو بنر",
  "hero-bottom": "هیروی پایانی",
};

/** ارقام فارسی — همان قاعدهٔ faNum در کل پروژه. */
const fa = (n: number | string) =>
  String(n).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);

export function AdminSite({ data }: { data: ShopData }) {
  const [authed, setAuthed] = useState(false);
  useEffect(() => {
    let active = true;
    fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "shop-admin" },
      body: JSON.stringify({ password: "" }),
    }).then(res => { if (active && res.ok) setAuthed(true); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const [password, setPassword] = useState("");
  // رمز فقط در حافظهٔ همین صفحه می‌ماند (برای ارسال به سرور هنگام ذخیره).
  const passwordRef = useRef("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [theme, setTheme] = useState<SiteTheme>({ ...data.site.theme });
  const [sections, setSections] = useState<HomeSection[]>(
    data.site.home.sections.map((s) => ({ ...s })),
  );

  const [savedTheme, setSavedTheme] = useState<SiteTheme>({ ...data.site.theme });

  const palettes = useMemo(() => PALETTE_KEYS, []);

  async function tryLogin(e: React.FormEvent) {
    e.preventDefault();
    // اعتبار رمز را همان سرور می‌سنجد (همان رمزِ پنل Blazor، همان پیام خطا).
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "shop-admin" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "رمز درست نیست.");
        return;
      }
      passwordRef.current = password;
      setError(null);
      setAuthed(true);
      setPassword("");
    } catch {
      setError("ارتباط با سرور برقرار نشد.");
    }
  }

  function pickPalette(key: string) {
    setTheme((t) => ({ ...t, palette: key }));
    // پیش‌نمایش فوری، همان کاری که پنل Blazor با shopTheme.apply می‌کند.
    applyTheme({ palette: key, radiusCard: theme.radiusCard, radiusSurface: theme.radiusSurface });
    setSaved(false);
  }

  function move(index: number, delta: number) {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    setSections((list) => {
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setSaved(false);
  }

  function toggle(index: number) {
    setSections((list) => list.map((s, i) => (i === index ? { ...s, on: !s.on } : s)));
    setSaved(false);
  }

  async function save() {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/site/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Requested-With": "shop-admin" },
        // رمز فقط در حافظهٔ همین تب است؛ هیچ‌جا ذخیره نمی‌شود.
        body: JSON.stringify({ password: passwordRef.current, theme, home: { sections } }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSaveError(body.error ?? "ذخیره نشد.");
        return;
      }
      setSaved(true);
      setSavedTheme({ ...theme });
    } catch {
      setSaveError("ارتباط با سرور برقرار نشد.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin">
      {!authed ? (
        <section className="zone admin-login" aria-labelledby="adm-title">
          <div className="zone-head">
            <div className="zone-title">
              <span className="zone-badge">
                <Glyph name="shield" strokeWidth={1.8} />
              </span>
              <div>
                <h2 id="adm-title">ورود مدیر سایت</h2>
                <p className="zone-sub">برای تغییر تم و چیدمان صفحهٔ اصلی</p>
              </div>
            </div>
          </div>
          <form className="adm-form" onSubmit={tryLogin}>
            <label className="adm-field">
              <span>رمز مدیر</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && <p className="adm-error" role="alert">{error}</p>}
            <button className="btn-primary" type="submit">
              ورود
            </button>
          </form>
        </section>
      ) : (
        <section className="zone" aria-labelledby="adm-title">
          <div className="zone-head">
            <div className="zone-title">
              <span className="zone-badge">
                <Glyph name="grid" strokeWidth={1.8} />
              </span>
              <div>
                <h2 id="adm-title">مدیریت سایت</h2>
                <p className="zone-sub">تم رنگی، گردی گوشه‌ها و ترتیب بخش‌های صفحهٔ اصلی</p>
              </div>
            </div>
            <div className="zone-tools">
              <Link className="sec-more" to="/">
                دیدن سایت <Glyph name="chevron" strokeWidth={2} />
              </Link>
            </div>
          </div>

          {saved && (
            <p className="adm-ok" role="status">
              ذخیره شد — برای دیدن تغییر، صفحهٔ اصلی را باز کنید.
              {savedTheme.palette !== data.site.theme.palette ? " (پیش‌نمایش قبلاً اعمال شد)" : ""}
            </p>
          )}

          <h3 className="adm-h3">تم رنگی</h3>
          <div className="adm-palettes" role="radiogroup" aria-label="پالت رنگی">
            {palettes.map((key) => (
              <button
                key={key}
                type="button"
                role="radio"
                tabIndex={key === theme.palette ? 0 : -1}
                aria-checked={key === theme.palette}
                className={"adm-pal" + (key === theme.palette ? " on" : "")}
                onClick={() => pickPalette(key)}
              >
                <span className="adm-swatches" aria-hidden="true">
                  {(SWATCHES[key] ?? SWATCHES.forest).map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </span>
                <b>{PALETTE_NAMES[key] ?? key}</b>
              </button>
            ))}
          </div>

          <h3 className="adm-h3">گردی گوشه‌ها</h3>
          <div className="adm-sliders">
            <label className="adm-slider">
              <span>کارت‌ها</span>
              <input
                type="range"
                min={0}
                max={20}
                value={theme.radiusCard}
                onChange={(e) => {
                  const radiusCard = Number(e.target.value);
                  setTheme((t) => ({ ...t, radiusCard }));
                  applyTheme({ palette: theme.palette, radiusCard, radiusSurface: theme.radiusSurface });
                  setSaved(false);
                }}
              />
              <b className="num">{fa(theme.radiusCard)}px</b>
            </label>
            <label className="adm-slider">
              <span>سطح‌های بزرگ (هیرو/زون)</span>
              <input
                type="range"
                min={0}
                max={28}
                value={theme.radiusSurface}
                onChange={(e) => {
                  const radiusSurface = Number(e.target.value);
                  setTheme((t) => ({ ...t, radiusSurface }));
                  applyTheme({ palette: theme.palette, radiusCard: theme.radiusCard, radiusSurface });
                  setSaved(false);
                }}
              />
              <b className="num">{fa(theme.radiusSurface)}px</b>
            </label>
          </div>

          <h3 className="adm-h3">بخش‌های صفحهٔ اصلی</h3>
          <p className="adm-note">ترتیب با جابه‌جایی ردیف‌ها عوض می‌شود؛ کلید کنار هر ردیف آن را نشان/پنهان می‌کند.</p>
          <ul className="adm-sections">
            {sections.map((sec, idx) => (
              <li key={sec.id} className={"adm-row" + (sec.on ? "" : " off")}>
                <button
                  type="button"
                  className="adm-move"
                  aria-label="بالا"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                >
                  ▲
                </button>
                <button
                  type="button"
                  className="adm-move"
                  aria-label="پایین"
                  disabled={idx === sections.length - 1}
                  onClick={() => move(idx, 1)}
                >
                  ▼
                </button>
                <span className="adm-row-title">{SECTION_NAMES[sec.id] ?? sec.id}</span>
                <span className="adm-row-id num">{sec.id}</span>
                <label className="adm-toggle">
                  <input type="checkbox" checked={sec.on} onChange={() => toggle(idx)} />
                  <span>نمایش</span>
                </label>
              </li>
            ))}
          </ul>

          <div className="adm-actions">
            <button type="button" className="btn-primary" onClick={save} disabled={saving}>
              {saving ? "در حال ذخیره…" : "ذخیره تنظیمات"}
            </button>
            {saveError && <p className="adm-error" role="alert">{saveError}</p>}
          </div>
        </section>
      )}
    </div>
  );
}
