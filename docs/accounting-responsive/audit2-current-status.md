> **LATEST package4:** بخش خودکار با Narrator اجرا شد ولی کاربر خواندن نام‌های فنی به‌جای فارسی را گزارش کرد؛ پذیرش شنیداری رد، بسته باز، نام‌گذاری container/model در حال اصلاح و Windows validation نسخهٔ تازه باز است. سه بسته باقی؛ main بستهٔ۳ محفوظ.

> **LATEST:** بستهٔ۳ در هر دو main بسته شد (DotNet `eff2e6d`، Tauri `dc935b2`)، سه بسته باقی است. بستهٔ۴ فعال است: [وظایف منتخب صفحه‌کلید/Narrator](windows-keyboard-narrator.md). کاربر فعلاً بخش خودکار را انتخاب کرده؛ Narrator و پذیرش کامل بستهٔ۴ باز است. وضعیت‌های pending بستهٔ۳ پایین تاریخچه‌اند.

> **LATEST:** شواهد واقعی بستهٔ۳ نسخهٔ۲ پذیرفته شد: [پذیرش و حدود](windows-fractional-dpi-accepted.fa.md)، ۸۹/۸۹ هش، شش مرحله، DPI96→168→96، workarea/normal/maximize/restore صحیح و شش تصویر بازبینی‌شده. انتشار/ادغام استاندارد طبق درخواست کاربر در جریان است؛ بسته فقط پس از موفقیت هر دو merge بسته می‌شود و سه بسته باقی می‌ماند. pending/blocked پایین تاریخچهٔ پیش از این گزارش است. بستهٔ۴: وظایف منتخب صفحه‌کلید/Narrator؛ نه پذیرش کلی accessibility.

> **آخرین وضعیت پس از ادغام:** بستهٔ ۲ در هر دو main بسته شد (DotNet `1b6903e`، Tauri `55da914`). چهار بسته باقی است. بستهٔ ۳ فعال است: [DPI کسری](windows-fractional-dpi.md)؛ اجرای تک‌نمایشگری جدید در انتظار گزارش، گذار واقعی چندنمایشگری به‌دلیل یک نمایشگر مسدود. موارد pending بستهٔ۲ در پایین تاریخچه‌اند.

> **LATEST / وضعیت جاری:** شواهد واقعی نسخهٔ ۵ بستهٔ ۲ پذیرفته شد: ۱۰ مرحله پاس، پنج گذار واقعی، ۴۴۰ مقایسه بدون مغایرت، بازگردانی دقیق. [گزارش پذیرش](windows-real-text-size-accepted.fa.md). کاربر انتشار/ادغام استاندارد را درخواست کرده؛ بسته فقط پس از ادغام موفق هر دو مخزن بسته می‌شود. بخش‌های pending پایین، تاریخچهٔ نسخه‌های قبلی‌اند و وضعیت فعلی نیستند. پس از ادغام بستهٔ ۲، چهار بسته باقی است؛ بستهٔ ۳ مربوط به DPI کسری و گذار واقعی بین نمایشگرهاست.

# Current audit2 status versus historical notes

## Current package acceptance — supersedes historical Contrast gaps
[Native WPF Contrast acceptance](wpf-native-contrast.md): package 1 accepted after the source-verified user Windows run, seven test groups and independent selected-image review. Five packages remain; audit2 open, audit3 not started. Exact system settings restoration passed. GitHub hosted CI was billing-blocked; this is explicitly local Windows evidence, not a hosted-CI success. The older pending/no-native-Contrast statements below are historical and superseded for package 1 only.

UI/UX first,labs second;CI is not full UX acceptance. Audit2 remains open and audit3 has not started. This is a retrospective source/status clarification,not a new text-size implementation or new native-runtime acceptance.

## WPF Text Size already exists
DotNet source has Theme/TextSizeService.cs(started by App.OnStartup):read-only per-user Accessibility TextScaleFactor registry DWORD,100–225% supported normalization,invalid/inaccessible fallback100%;refresh on UI dispatcher every2seconds. Resource values recomputed from fixed base values,not cumulative scaling;root system-message font also has a factor-backed resource. Not DPI/window transform and not a WinRT UISettings integration. Diagnostic factor injection is distinct from physical OS slider change.

Source revisions223fde4,f5c95b6,34b35c5 already added bridge/custom-tab follow-up/inherited system text. Therefore the historical audit-part2 statement that independent text-size integration is unimplemented is superseded. Likewise STATUS old main-untouched and pending startup statements are historical snapshots,not present GitHub state. Earlier failed runs remain history,not silently erased or presented as latest failures.

DotNet local source consistency guard found111DynamicResource AX.Font references,14declared AX keys,no missing referenced key and no numeric literal XAML FontSize in application XAML(excludes bin/obj). Checks startup hookup,base multiplication and diagnostic finally restoration seam at source level. This is regex/XML/source consistency,not proof all rendered WPF text/all C# fonts/FlowDocuments/fonts from third-party templates scale. Run python quality/accounting-responsive/wpf-text-size-source-check.py in DotNet. This script is not a WPF runtime test and reads no OS registry.

## Fresh runtime evidence update
[Displayed Windows refresh](windows-text-size-refresh.md):run50363535685 on DotNet source abc771b,6jobs/artifact JSONs pass. This is fresh injected-preference runtime evidence,not physical OS slider or full accessibility acceptance. Original source-retrospective wording below describes its earlier scope.

## Evidence hierarchy
Existing DotNet docs wpf-text-size-bridge.md,wpf-folder-tab-text-size.md and Diagnostics/TextSizeRuntimeProbe.cs/TextSizeMatrixProbe.cs describe implemented code/injected native probes. Workflow accounting-native-layout.yml includes displayed text-size-probe. Probe source/workflow presence is not fresh execution evidence. No new Windows run/artifact inspection or physical text-slider test performed in this retrospective. Previous remote successes must be read with their exact commit/artifact scopes,not elevated to physical OS validation.

## Open, not reimplemented
Physical Windows Text Size slider change/live polling,real fractional DPI and multi-monitor transitions,Narrator/AT and all-forms225% overlap/occlusion remain open. Native Contrast package 1 is accepted with the bounded scope linked above. New browser forced-colors fixes are emulation,not native WPF contrast acceptance. Forced-mode axe color-report mismatch remains unresolved. Recent guest/mobile route/history,spacing and color-media probes have their own bounded scopes;no global completion percentage.

Read source before fixing:do not recreate an existing bridge because an old report says missing. Source retrospective does not change font/layout behavior. No product/storefront/native-runtime/catalog/financial-data changes in this documentation/guard patch. Main is routinely updated via CI-reviewed PRs;checkpoint tag remains preserved.


## Active package 2 — real Windows Text Size, not yet accepted
[Automatic local Settings UI harness](windows-real-text-size.md) is prepared under explicit user permission. Actual slider and Apply only; no registry-writing or injected-factor substitute. Source/build/profile isolation and UI-based recovery/watchdog are provided. Local build and 41 mock/parser/legacy-encoding/process/source checks pass, but actual Windows Settings execution, observer convergence and recovery still await the user ZIP. Five packages remain; do not close package 2 or start package 3.


## نسخهٔ ۳ — کشف رابط Settings ویندوز ۱۰
گزارش واقعی نسخهٔ ۲: پیش‌بررسی نحو و ۹ مرحلهٔ ساخت/رگرسیون گذشت؛ آزمون تغییر واقعی شروع نشد، چون هیچ slider/button کشف نشد. این نتیجه پذیرش بسته نیست. علت دقیق هنوز اثبات نشده است.
نسخهٔ ۳ پنجرهٔ بالایی متعلق به Settings یا میزبان دارای زیرعنصر SystemSettings را بررسی می‌کند، پنجرهٔ مبهم را رد می‌کند، پیمایش محدود RawView و کشف بر اساس الگوی UIA دارد و تا ۱۵ ثانیه منتظر آماده‌شدن ارائه‌دهنده می‌ماند. اجرای کلاینت UIA در MTA است. گزارش ساختاری فقط شناسه/نوع/کلاس و مشخصات عددی بازه‌ها را ثبت می‌کند، نه نام حساب یا محتوای متن‌ها. محدوده‌های مجاز و توقف امن/بازگردانی تغییر نکرده‌اند؛ نوشتن مستقیم رجیستری اضافه نشده است.
۴۹ بررسی محلی گذشت؛ آزمایش واقعی UIA ویندوز و پذیرش همچنان در انتظار گزارش کاربر است. ZIP جدید را در پوشهٔ تازه استخراج کنید. بستهٔ ۳ شروع نشده و پنج بسته باقی است.


## نسخهٔ ۴ — اصلاح بزرگ‌نمایی دوبارهٔ فونت ارث‌بری‌شده
گزارش واقعی اجرای `20261219-023451-4f55dbdd` با ۸۶ هش منبع مطابق commit `0a9eaa7` بررسی شد: ۹ مرحله پاس، تغییر UIA واقعی ۱۰۰ به ۱۲۵ موفق، polling فعال، ۸۸ هدف پایدار و یک مغایرت (۱۳٫۷۵ موردانتظار، ۱۷٫۵ واقعی). بازگردانی مؤثر ویندوز و فونت‌ها تأیید شد؛ ایجاد DWORD پیش‌فرض ۱۰۰ توسط خود Windows پنهان نشده است. تصویر مرحلهٔ ۱۲۵ بررسی شد، نه همهٔ تصاویر/فرم‌ها.
مسیر معیوب production: `AX.Font.SystemMessage = SystemFonts.MessageFontSize * factor`. مقدار SystemFonts می‌تواند پس از تغییر واقعی ویندوز قبلاً بزرگ شده باشد؛ ۱۱ به ۱۴ گرد می‌شود و ضرب دوباره در ۱٫۲۵ نتیجهٔ ۱۷٫۵ می‌دهد. آزمون تزریقی قبلی این مسیر OS را تحریک نمی‌کرد.
اصلاح: snapshot یک‌بارهٔ فونت پیام در ابتدای نشست، نرمال‌سازی نسبت به ترجیح واقعی همان زمان، اعمال ضریب فقط بر مبنای ثابت. نسبت‌ها و بازگشت به اندازهٔ اولیه برای شروع‌های غیر۱۰۰ نیز حفظ می‌شوند؛ گردکردن فونت سیستم در شروع نشست حفظ می‌شود. کلاس production `MessageFontBaseline` در PolicyChecks با ۲۸ گذار، بازگشت، ورودی نامعتبر و رگرسیون ۱۱→۱۳٫۷۵ آزمایش شد. Observer هیچ هدفی را حذف نکرده و تلرانس/معیار صفر مغایرت شل نشده است؛ مسیر بصری، منبع مقدار و اندازهٔ فونت سیستم برای تشخیص دقیق‌تر افزوده شد، بدون محتوای متن‌ها.
ساخت WPF: صفر خطا/هشدار؛ ۵۲ تست harness، PolicyChecks، source guard و contract محلی پاس. این‌ها اجرای واقعی UIA ویندوز نیستند. نسخهٔ ۴ باید همهٔ گذارها و بازگردانی را در ویندوز طی کند؛ بستهٔ ۲ هنوز پذیرفته نشده، main بدون تغییر و بستهٔ ۳ شروع نشده است.


## نسخهٔ ۵: بازبینی پیش از اجرای مجدد
اصلاح double scaling حفظ شد؛ gate هر ۹ رگرسیون، اندازه‌گیری latency، disarm watchdog و finished زودهنگام اصلاح شد. ۶۳ تست harness و ۱۵۸۷۶ حالت محاسباتی پاس. جزئیات در [بازبینی نسخهٔ ۵](package2-review-v5.fa.md). پذیرش native در انتظار اجرای کاربر؛ main بدون تغییر.

## جمع‌بندی جاری پس از بستهٔ ۶

- بسته‌های ۱ تا ۴ در همان دامنهٔ پذیرش پیشین بسته‌اند؛ Narrator کنار گذاشته شده است، نه موفق.
- بستهٔ ۵ طبق دستور صریح کاربر متوقف و تأییدنشده است؛ آخرین اجرای بومی `3febaa28` هر سه مرحله ناموفق و پنج مورد UI میزبان Tauri اجرا‌نشده بود. توقف به معنی قبولی نیست.
- بستهٔ ۶: کنترل‌های سرور و جمع‌بندی با محدودیت‌ها انجام شد؛ خروج بی‌قیدوشرط ممیزی دوم تأیید نشده است.
- ساخت‌های بستهٔ ۶ روی snapshot محلی انجام شدند؛ تطبیق انتشار نشان داد main در برخی فایل‌ها جدیدتر است. آن‌ها به‌عنوان گواه ساخت تازهٔ main معرفی نمی‌شوند؛ کد جدیدتر main حفظ می‌شود.
- ادامهٔ برنامهٔ اصلی: ممیزی سومِ موبایل، safe area، کیبورد و متن؛ هنوز آغاز نشده است. شش بستهٔ پیگیری، شش بخش از برنامهٔ ده‌بخشی نیستند.
- [گزارش نهایی](../audits/audit2/package6-final-review/REPORT.fa.md) و [ثبت انتشار و حدود تطبیق](../audits/audit2/package6-final-review/PUBLICATION.fa.md).
