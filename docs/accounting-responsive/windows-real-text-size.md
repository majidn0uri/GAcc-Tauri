> **LATEST / وضعیت جاری:** شواهد واقعی نسخهٔ ۵ بستهٔ ۲ پذیرفته شد: ۱۰ مرحله پاس، پنج گذار واقعی، ۴۴۰ مقایسه بدون مغایرت، بازگردانی دقیق. [گزارش پذیرش](windows-real-text-size-accepted.fa.md). کاربر انتشار/ادغام استاندارد را درخواست کرده؛ بسته فقط پس از ادغام موفق هر دو مخزن بسته می‌شود. بخش‌های pending پایین، تاریخچهٔ نسخه‌های قبلی‌اند و وضعیت فعلی نیستند. پس از ادغام بستهٔ ۲، چهار بسته باقی است؛ بستهٔ ۳ مربوط به DPI کسری و گذار واقعی بین نمایشگرهاست.

# Package 2 active: real Windows Text Size and live polling

UI/UX first, labs second. Package 1 (native Contrast) is closed. **Five packages remain; package 2 is active and NOT accepted; package 3/audit3 has not started.**

## Existing implementation, not duplicated
TextSizeService already reads HKCU Software/Microsoft/Accessibility TextScaleFactor and polls on a UI DispatcherTimer every two seconds. Its diagnostic factor-injection seam is not a real Windows slider change. Product changes in this package only add read-only tick/override diagnostics; the preference reader and scaling formula are not reimplemented.

## Explicit local permission and method
The user selected automatic Settings UI with initial-value restoration. The new local harness drives the actual Windows Settings Text Size RangeValue slider and identifiable Apply Invoke pattern. It rejects brightness/volume ranges, ambiguous controls and unsupported pages; there is no registry-write, coordinate-click or SendKeys fallback. Windows Settings is required closed initially; no existing Settings/GAcc window is killed. Settings is opened on the OS-specific Text Size URI and may be maximized/scrolled to reveal identified controls.

The separate WPF observer never calls SetTestFactor or Refresh. Each real OS transition must advance the existing poll counter, converge to the actual registry preference, scale persistent controls/custom tabs and a newly created control, with no layout zoom/DPI change. Targets are 125/150/200/225/100 plus original, removing adjacent duplicates. A minimum four real transitions is required. Per-step sampled convergence budget is eight seconds, with a 25-second observation timeout. These are test criteria, not measured results yet.

## Safety, restoration and evidence
Source/build/profile are isolated; optional official SDK bootstrap is hash-verified. Parent finally, a separate watchdog and an emergency restore launcher use the same Settings UI to restore the original percentage. No registry repair fallback is used. If Settings itself hangs or controls are unavailable, automatic restoration may fail; the saved percentage and manual Settings recovery instructions remain locally available. An originally missing default registry value can be materialized as DWORD=100 by Windows Settings; exact raw presence and effective percentage restoration are reported separately, never hidden by deleting the value.

Output: Desktop GAcc-Text-Size-Report-*.zip with summary, real UI-step readback, WPF observer JSON, test-window-only images, privacy-limited control IDs, source fingerprints and logs. No automatic upload, real financial data, account sign-in or raw desktop/Settings account screenshots.

## Delivery and validation limits
Harness: `quality/accounting-responsive/windows-text-size/RUN-TEXT-SIZE.cmd` in DotNet, with Persian README beside it. The user receives a minimal complete source ZIP; stage/build then three builds plus seven test groups execute automatically. Local .NET build passes with zero warnings/errors; source/contract/policy checks and 41 parser/legacy-encoding/UIA-mock/process/source-guard checks pass. **No actual Windows Settings execution or native UIA recovery on the user's PC has been observed for this package yet.** GitHub Actions remains billing-blocked; no hosted-CI success is claimed. Await the user's generated report before acceptance/main integration. Contrast, physical DPI/multimonitor, full Narrator tasks and all-form clipping are not newly accepted by these preparations.


## Local delivery v2: Windows PowerShell 5.1 encoding correction
The user's first run failed while parsing the helper, before the Settings slider test began. A UTF-8-without-BOM Persian Apply-label literal was decoded as the legacy Windows codepage and corrupted PowerShell quotes. This was a delivery defect, not a successful OS test. All executable PowerShell sources are now ASCII-only; Persian/Arabic labels are constructed from explicit Unicode codepoints at runtime. The actual executing PowerShell parses each private helper before dot-sourcing it. All five scripts are also checked under CP1252/CP1256 decoding in the local test suite. Forty-one local checks pass; this is still not actual Windows Settings/UIA acceptance. Await the user's v2 ZIP result; five packages remain, package 2 open.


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
