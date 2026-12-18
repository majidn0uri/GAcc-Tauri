> **اصول حاکم طراحی:** [اصل اول: UI/UX؛ اصل دوم: دو فایل مرجع](DESIGN-PRINCIPLES.md). تمام تغییرات گذشته و آینده مشمول‌اند؛ [بازبینی گذشته](docs/design/uiux-retrospective.md).

# GAcc — سامانهٔ حسابداری سازمانی (نسخهٔ ۲)

بازنویسی کامل پروژهٔ .NET قبلی (Blazor + WPF) با استک مدرن:

| لایه | استک |
|---|---|
| **وب** | React 18 + Vite 6 + PWA (vite-plugin-pwa / Workbox) |
| **ویندوز** | Tauri 2 + Rust core (SQLite محلی، فرمان‌های `invoke`) |
| **UI/UX** | React + Tailwind CSS + Radix / shadcn-style + Lucide + فونت وزیرمتن + ECharts |

همان قواعد، همان فرم‌ها و همان ۹ پالت رنگی نسخهٔ قبلی — با یک زبان داده و یک منبع حقیقت.

---

## نمای صفحه‌ها

| داشبورد | پوستهٔ فرم — ردیف‌ها |
|---|---|
| ![داشبورد](docs/screenshots/dashboard.png) | ![فرم](docs/screenshots/form-rows.png) |

| ورود | تم تیره (وان‌دارک پرو) |
|---|---|
| ![ورود](docs/screenshots/login.png) | ![تیره](docs/screenshots/dark-theme.png) |

| مشخصات فرم | تنظیمات |
|---|---|
| ![مشخصات](docs/screenshots/form-fields.png) | ![تنظیمات](docs/screenshots/settings.png) |

---

## اجرا

```bash
# وب (توسعه)
npm install
npm run dev            # http://localhost:5173

# وب (بیلد + پیش‌نمایش)
npm run build
npm run preview

# ویندوز (Tauri 2 — نیازمند Rust + WebView2)
npm run tauri:dev
npm run tauri:build    # نصب‌کنندهٔ NSIS/MSI
```

### ویندوز: فقط چهار فایل BAT

| فایل | کاربرد |
|---|---|
| `run-web.bat` | اجرای وب حسابداری در مرورگر؛ `--build` برای build و preview وب |
| `run-pc.bat` | اجرای توسعه‌ای دسکتاپ؛ پنجرهٔ ترمینال باید باز بماند. `--check` فقط پیش‌نیازها را بررسی می‌کند. |
| `build-app.bat` | ساخت برنامه و نصب‌کنندهٔ مستقل Windows؛ `--portable` فایل اجرایی را در `dist-app` نیز کپی می‌کند. |
| `run-shop.bat` | اجرای فروشگاه؛ مستقل از حسابداری و بدون تغییر در این پاک‌سازی |

**استفادهٔ معمول:** برای دیدن حسابداری در مرورگر `run-web.bat`، برای توسعهٔ دسکتاپ `run-pc.bat`، و برای ساخت خروجی قابل نصب `build-app.bat` را اجرا کنید.

فایل‌های قدیمی patch، repair، debug و انتشار بنا به درخواست حذف شده‌اند؛ اجرای آن‌ها لازم نیست. نسخه‌های قدیمی در تاریخچهٔ Git باقی‌اند. ابزارهای بررسی توسعه‌دهنده در `tools/` هستند و برای اجرای روزمره لازم نیستند.

`run-pc.bat` دیگر به BATهای حذف‌شده وابسته نیست؛ در مسیر fallback دانلود crate از Cargo استفاده می‌کند و برای toolchain ناقص از rustup رسمی. قابلیت قدیمی جست‌وجوی خودکار mirror/proxy در فایل‌های حذف‌شده دیگر وجود ندارد. در مشکل شبکه، `HTTPS_PROXY` محیط خود را تنظیم و لاگ `run-pc.log` را بررسی کنید؛ تغییر رجیستری یا بازنشانی اجباری Git لازم نیست.

برای پیش‌نیازهای Windows به Node.js، Rust با toolchain MSVC، C++ Build Tools و WebView2 نیاز دارید. دریافت اولیهٔ وابستگی‌ها اینترنت می‌خواهد؛ اسکریپت دسکتاپ ابتدا مسیر cache/offline را امتحان می‌کند. برای همگام‌سازی اجباری `--online` موجود است. دستور `run-web.sh` برای لینوکس/مک حفظ شده است.

### حساب‌های نمونه (حالت دمو)

| نام کاربری | رمز |
|---|---|
| `admin` | `GAcc@1405!` |
| `hesabdar` | `Hesab@1405!` |
| `bodjeh` | `Bodjeh@1405!` |

یا از دکمهٔ **ورود بدون حساب** (`?guest=1`) برای دیدن فوری پوستهٔ فرم استفاده کنید.

---

## ساختار

```
gacc/
├── web/                     # اپ React + Vite + PWA
│   └── src/
│       ├── app/             # Router و صفحهٔ ۴۰۴
│       ├── components/
│       │   ├── ui/          # Button، Input، Dialog، Tooltip، Popover… (shadcn-style)
│       │   ├── layout/      # TitleBar، Sidebar، StatusBar، AppShell، ThemePicker
│       │   ├── forms/       # FieldControl، GridTable، MiniTable
│       │   └── charts/      # ظرف ECharts
│       ├── features/
│       │   ├── auth/        # LoginPage + منطق ورود (پورت GAcc.Auth)
│       │   ├── budget/      # FormShellPage — پوستهٔ ۸ فرم
│       │   ├── accounting/  # داشبورد با ECharts
│       │   └── settings/    # تنظیمات + وضعیت هستهٔ Rust
│       ├── data/            # forms.ts (کاتالوگ ۸ فرم) + demo.ts
│       ├── stores/          # zustand (نشست، تب‌ها، تم، ریل سایدبار)
│       ├── themes/          # ۹ پالت CSS variables
│       └── lib/             # persian.ts (جلالی/ارقام)، echarts، tauri، utils
├── src-tauri/               # هستهٔ ویندوز
│   ├── src/lib.rs           # فرمان‌ها: app_info، open_form، save/load_grid_rows، audit_log
│   ├── src/catalog.rs       # آینهٔ کاتالوگ ۸ فرم + آزمون
│   ├── src/db.rs            # SQLite (ردیف‌های گرید + دفتر رویداد) + آزمون
│   └── tauri.conf.json      # پنجره frameless، NSIS/MSI، CSP
├── run-web.bat / run-pc.bat
└── .env.example
```

---

## نگاشت نسخهٔ .NET → نسخهٔ ۲

| نسخهٔ ۱ (‎.NET) | نسخهٔ ۲ |
|---|---|
| `shared/GAcc.Forms/FormCatalog.cs` (۸ فرم) | `web/src/data/forms.ts` |
| `FormShell.razor` (پوستهٔ فرم، تب‌های زون) | `features/budget/form-shell-page.tsx` |
| `Login.razor` + `GAcc.Auth` (اعتبارسنجی/کپچا/قفل) | `features/auth/login-page.tsx` + `auth-core.ts` |
| `GAcc.Web` (Blazor Server) | React + Vite + PWA |
| `GAcc.Desktop` (WPF) | Tauri 2 + Rust (`src-tauri/`) |
| `ColorThemes.g.cs` + `color-themes.css` (۹ تم) | `themes/themes.css` + `stores/ui-store.ts` |
| `FormTabStore` (تب‌های باز هر بخش) | `stores/ui-store.ts` (`tabsBySection`) |
| `run-pc.bat` / `run-web.bat` | همان نام‌ها، با Node/Tauri |

## تصمیم‌های فنی

- **کاتالوگ فرم‌ها هیچ رفتار hard-code ندارد** — همهٔ صفحات (سایدبار، پوسته، داشبورد) از `forms.ts` تغذیه می‌شوند؛ افزودن فرم نهم فقط یک سید جدید است.
- **۹ پالت** با CSS variables معنایی (`--forest`, `--lime`, `--ink`…) پیاده شده؛ ECharts هم رنگ‌ها را از همین توکن‌ها می‌خواند و با تغییر تم دوباره ساخته می‌شود.
- **RTL اصیل**: `dir="rtl"` + فونت وزیرمتن بومی‌شده در `public/fonts`، ارقام فارسی فقط در نمایش (`lib/persian.ts`)، ذخیره همیشه لاتین.
- **PWA**: manifest فارسی/RTL، آیکون maskable، کش Workbox برای آفلاین.
- **Tauri**: پنجرهٔ frameless با کنترل‌های سفارشی (TitleBar)، تک‌نمونه‌ای، SQLite برای ردیف‌های گرید و دفتر رویداد، CSP محدود.
- **هشدار امنیتی حفظ‌شده**: ورودِ نسخهٔ ۲ دمو است (مانند نسخهٔ ۱)؛ برای تولید باید با ASP.NET Core Identity یا OIDC جایگزین شود.

## آزمون و کیفیت

```bash
npx tsc --noEmit -p web      # TypeScript strict
npm run lint                 # ESLint 9
npm run build                # بیلد تولیدی + PWA
cd src-tauri && cargo test   # آزمون‌های Rust (کاتالوگ + SQLite)
```
