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

روی ویندوز: `run-pc.bat` و `run-web.bat` (بازسازی‌شدهٔ نسخهٔ قبلی با همان سطح امکانات: لاگ قدم‌به‌قدم `run-web.log` / `run-pc.log`، سوییچ‌های بررسی و بیلد).

| اسکریپت | کار | سوییچ‌ها |
|---|---|---|
| `run-web.bat` | **نصب خودکار Node** در صورت نبود → نصب وابستگی → سرور توسعه (`http://localhost:5173/login`) | `--check` · `--no-install` · `--setup` · `--install` · `--build` (بیلد تولیدی + preview) · `--port=N` · `--no-open` |
| `run-pc.bat` | **نصب خودکار پیش‌نیازها** (Node/Rust/C++ Build Tools/WebView2) → `cargo test --offline` → بیلد فرانت → Tauri dev یا نصب‌کننده | `--check` (فقط بررسی) · `--no-install` (بدون نصب خودکار) · `--setup` · `--install` · `--build` (NSIS/MSI) · `--no-open` · `--online` (اجبار همگام‌سازی شبکه) |
| `run-web.sh` | همان run-web برای لینوکس/مک | `--check` · `--install` · `--build` · `--port=N` · `--no-open` |
| `run-pc-debug.bat` | **اگر run-pc فوری بسته شد**: اجرای گام‌به‌گام با pause بعد از هر مرحله + لاگ `run-pc-debug.log` | — |
| `cargo-net.bat` | **اگر `cargo test` با `[35] SSL connect error` شکست خورد**: پروکسی ویندوز یا متغیر `HTTPS_PROXY` را می‌خواند، `~/.cargo/config.toml` را با `[http] proxy` و در صورت نیاز آیینهٔ `rsproxy.cn` می‌نویسد، کش ایندکس خراب را پاک می‌کند و با `cargo fetch` صحتش را ثابت می‌کند. لاگ: `cargo-net.log` | `/auto` (بدون pause) |
| `build-app.bat` | **اپ مستقل ویندوزی بساز** — بدون پنجرهٔ CMD و بدون Vite. `npm run tauri:build` + جمع‌آوری خروجی در `src-tauri\target\release\bundle\` | `--portable` (کپی `GAcc.exe` به `dist-app\`) · `--open` |
| `VERSION` | **منبع واحد نسخهٔ اسکریپت‌ها** — همهٔ `.bat` ها و `run-web.sh` نسخهٔ خود را از این فایل می‌گیرند. | — |
| `tools/sync-versions.py` | نسخه‌ها را همگام می‌کند: `--check` (فقط بررسی، exit 1 در اختلاف) · `--bump` (نسخهٔ جدید تاریخ‌دار) · بدون سوییچ (بازنویسی) | `--check` · `--bump` |
| `tools/check-bat-files.py` | بررسی سالم‌بودن `.bat` ها: CRLF، ASCII، وجود label برای هر `goto`، تکراری‌نبودن label، وجود `BATVER` | — |
| `tools/gen-theme-css.py` | ساخت `web/src/themes/themes.css` مستقیماً از CSS اصلی .NET. `--check` اگر پالت کسی دست‌کاری شده باشد exit 1 می‌دهد؛ `--verify-colors` تست رفت‌وبرگشت hex→HSL→hex (۴۴۳/۴۴۳) | `--check` · `--verify-colors` |
| `tools/palette.json` | پالت خام استخراج‌شده از `marz.css` (`:root` + `olive`) و `color-themes.css` (۸ تم + سایدبار) — ورودی `gen-theme-css.py` | — |
| `tools/check-theme-colors.mjs` | رنگ‌های **محاسبه‌شده در مرورگر واقعی** را برای ۹ تم می‌خواند و با hex نسخهٔ اصلی مقایسه می‌کند (۱۹۲ مقدار). باگ‌هایی که فقط رندر نشان می‌دهد — مثلاً ست‌نشدن `data-theme` روی `<html>` — را می‌گیرد | — |
| `tools/check-grid-columns.py` | ستون‌های گرید هر ۸ فرم را با `FormCatalog.cs` مقایسه می‌کند: کلید، عنوان، عرض، numeric و **ترتیب**. تفاوت نیم‌فاصله با فاصلهٔ ساده را هم گزارش می‌دهد | `--snapshot` |
| `run-pc.bat` — نکته | تست‌ها در crate مستقل **`core/`** (`gacc-core`) هستند: `catalog` + `db` بدون هیچ وابستگی به Tauri. `cargo test` فقط همین را اجرا می‌کند (چند ثانیه، بدون WebView2/MSVC) و پوستهٔ `src-tauri` برای `tauri:dev`/`tauri:build` بکار می‌رود. | — |
| `fix-rust.bat` | **اگر دانلود Rust شکست خورد**: تشخیص **پروکسی سیستم ویندوز** (دلیل اصلی «مرورگر باز می‌کند ولی curl تایم‌اوت می‌دهد») + تست IPv4 + اسکن ۵ آیینهٔ Rust (aliyun/tuna/ustc/sjtu/rsproxy) → نصب toolchain با `rustup toolchain install` از اولین منبعی که جواب دهد؛ در صورت لزوم آیینهٔ crates.io. لاگ: `fix-rust.log` | `/auto` (بدون pause، برای فراخوانی از run-pc) |

هر اجرا به‌صورت کامل در `run-web.log` / `run-pc.log` کنار همان فایل ثبت می‌شود — حتی اگر پنجره بلافاصله بسته شود.

> **پروکسی سیستم ویندوز:** اگر مرورگر سایت‌ها را باز می‌کند ولی `curl` / `rustup` / `cargo` تایم‌اوت می‌دهند، پروکسی سیستم (مثلاً `127.0.0.1:10808`) فعال است اما ابزارهای خط فرمان آن را نمی‌خوانند. `fix-rust.bat` خودش پروکسی را از رجیستری می‌خواند و در `~/.cargo/config.toml` مقدار `http.proxy` را می‌نویسد تا `cargo test` هم کار کند.
>
> **چرا `run-pc.bat` پنجرهٔ CMD را باز نگه می‌دارد؟** حالت **development** است: Vite روی `localhost:5173` سرو می‌کند و `cargo run` کنسول را می‌چسباند تا خطاها دیده شوند. طبیعی است.
> برای اپ واقعی (بدون CMD) یک بار `build-app.bat` بزنید؛ خروجی یک `.exe` است که رابط وب **داخل خودش** جای گرفته و سروری لازم ندارد.

> **آفلاین بعد از اجرای اول:** `run-pc.bat` پس از یک اجرای موفق **به اینترنت وصل نمی‌شود**. `npm install` وقتی `node_modules` کامل است رد می‌شود؛ `cargo test` با `--offline` اجرا می‌شود؛ و `CARGO_NET_OFFLINE=true` همهٔ فراخوانی‌های cargo داخل `tauri dev/build` را روی کش محلی نگه می‌دارد. `cargo-net.bat` فقط وقتی صدا زده می‌شود که کش واقعاً ناقص باشد (اجرای اول، یا تغییر `Cargo.toml`) — و در آن حالت هم خودش fallback است. برای اجبار همگام‌سازی شبکه از `--online` استفاده کنید.

> **نصب خودکار:** `run-pc.bat` و `run-web.bat` هر پیش‌نیاز جاافتاده را با winget **خودشان نصب می‌کنند** (نیازی به سوییچ نیست). برای جلوگیری از نصب خودکار از `--check` یا `--no-install` استفاده کنید.
>
> اگر چیزی تازه نصب شد (مخصوصاً Node یا Rust)، پنجرهٔ ترمینال را **ببندید و ترمینال تازه باز کنید** تا PATH به‌روز شود، سپس `run-pc.bat --check` را اجرا کنید.
>
> **Rust تازه نصب شده ولی خطا می‌دهد؟** بعد از نصب rustup با winget، اسکریپت خودش `rustup default stable` را اجرا می‌کند؛ اگر باز هم پیام «no Rust toolchain» دیدید، یک ترمینال تازه باز کنید و همین دستور را یک بار دستی بزنید:
> ```bat
> rustup default stable
> ```
>
> **اگر دانلود toolchain شکست خورد:** `run-pc.bat` **قبل از** دانلود ۳۰۰ مگابایتی یک تست شبکه انجام می‌دهد (`curl` روی `channel-rust-stable.toml`) و نتیجه را در `rustup-net.txt` و `rustup-diag.log` می‌نویسد. اگر تست موفق بود ولی دانلود شکست خورد، متن خطای کامل rustup (با `rustup -v`) داخل `run-pc.log` بعد از خط `[auto] download exit code` است. اگر تست هم شکست خورد، مشکل شبکه/سیستم محلی است (پروکسی، hosts، DNS، آنتی‌ویروس) و اسکریپت دقیقاً همان را می‌گوید.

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
