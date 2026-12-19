> **LATEST:** شواهد واقعی بستهٔ۳ نسخهٔ۲ پذیرفته شد: [پذیرش و حدود](windows-fractional-dpi-accepted.fa.md)، ۸۹/۸۹ هش، شش مرحله، DPI96→168→96، workarea/normal/maximize/restore صحیح و شش تصویر بازبینی‌شده. انتشار/ادغام استاندارد طبق درخواست کاربر در جریان است؛ بسته فقط پس از موفقیت هر دو merge بسته می‌شود و سه بسته باقی می‌ماند. pending/blocked پایین تاریخچهٔ پیش از این گزارش است. بستهٔ۴: وظایف منتخب صفحه‌کلید/Narrator؛ نه پذیرش کلی accessibility.

# بستهٔ ۳ — DPI کسری تک‌نمایشگری؛ گذار واقعی چندنمایشگری مسدود

## وضعیت جاری
بستهٔ ۲ بسته و ادغام شده است: DotNet main `1b6903e`، Tauri main `55da914` (PR38/25). چهار بسته باقی است. بستهٔ ۳ فعال و پذیرفته‌نشده؛ audit3/بستهٔ۴ شروع نشده است.

ابزار inventory کاربر در Windows10 build19045 یک نمایشگر ۱۹۲۰×۱۰۸۰ با DPI106 و مقیاس مؤثر ۱۱۰٫۴۱۶۷٪ گزارش کرد؛ بدون تغییر تنظیمات. این نتیجه فقط topology/DPI است، نه رندر یا گذار. نام/شناسهٔ شخصی و فایل خام کاربر در Git قرار نمی‌گیرد.

## تست جدیدِ قابل‌اجرا
`quality/accounting-responsive/windows-dpi/RUN-FRACTIONAL-DPI.cmd` در DotNet. همان process پنجرهٔ WPF را روی DPI واقعی فعلی می‌سنجد و `GetDpiForWindow` را با WPF مقایسه می‌کند؛ DPI تزریقی، تغییر Scale/Text Size/Contrast یا پیام ساختگی DPI ندارد. همان AdaptiveWindowRuntimeProbe موجود دوباره استفاده می‌شود: سه فرم × نه اندازه × دو تب = ۵۴ context. این آزمون معیارهای هندسی موجودِ هدف‌های فرم را دارد؛ تست تمام متن‌ها/occlusion/ورودی نیست. DPI هر context باید با DPI native آغازین برابر بماند. عکس‌های native-dpi با pixel size و DPI واقعی، صرفاً از پنجرهٔ آزمایشی composite می‌شوند، نه دسکتاپ؛ عکس‌های قدیمی matrix همچنان composite96DPI هستند و همین محدودیت در JSON ثبت شده است.

ساخت/پروفایل جدا، کپی منابع allowlist، عدم اتصال مالی/sign-in، bootstrap رسمی SDK با SHA512 و عدم upload خودکار از harness قبلی حفظ شده؛ consent صریح در اجرا؛ هر خطای build/regression فوراً متوقف می‌کند. شش مرحله شامل سه build، دو suite و probe جدید است. برای تست، GAcc باز را ببندید و تا پایان با پنجرهٔ آزمایشی کار نکنید. خروجی Desktop: `GAcc-Fractional-Dpi-Report-*.zip`. این ابزار preference سراسری تغییر نمی‌دهد و watchdog بازگردانی OS لازم ندارد؛ timeout روی فرایند متعلق به ابزار دارد.

## اعتبارسنجی محلی
ساخت Desktop/WpfPanelChecks صفر خطا و هشدار؛ PolicyChecks، source guard و contract پاس. تست‌های harness فقط parser/ASCII/codepage/process/source guard هستند؛ اجرای native Windows این نسخه هنوز انجام نشده است. موفقیت mock معادل موفقیت Windows نیست.

## محدودیت پذیرش
حتی اگر singleMonitorAutomatedPassed=true باشد، packageComplete=false و crossMonitorTested=false باقی می‌مانند. فعلاً فقط یک نمایشگر در دسترس است؛ برای بستن بخش گذار واقعی دست‌کم دو نمایشگر فعال Extend لازم است، ترجیحاً با Scale متفاوت. بدون شبیه‌سازی به‌جای سخت‌افزار و بدون جلو رفتن به بستهٔ بعدی.


## آخرین بررسی پس از گزارش کاربر
شواهد revision `f7f6de8` برای بخش تک‌نمایشگری پذیرفته شد: ۸۵/۸۵ منبع، ۶ مرحله، ۵۴ context و ۵ تصویر. اصلاح محدود جدید برای توقف drag/animation پیش از remeasure در OnDpiChanged انجام شده ولی runtime آن هنوز تأیید نشده. [گزارش و مانع دقیق](package3-dpi-review.fa.md). برای بستن بسته نمایشگر دوم Extend لازم است؛ بستهٔ ۴ شروع نشده؛ ۴ بسته باقی است.


## مرحلهٔ جدید: دو نمایشگر و رضایت جابه‌جایی خودکار
کاربر اعلام کرد اکنون دو نمایشگر دارد؛ Extend/Scale را نمی‌داند و اجازهٔ کشف خودکار و حرکت فقط پنجرهٔ آزمایشی، maximize/restore را داد. مجوز شامل تغییر تنظیم Scale/Text Size/چیدمان نمایشگرها تفسیر نشده است.

`RUN-MULTI-MONITOR-DPI.cmd` جدید نمایشگرهای فعال را شناسایی و همان HWND آزمایشی را با SetWindowPos واقعی از مبدأ به نمایشگرهای دیگر و به مبدأ می‌برد؛ پیام WM_DPICHANGED صرفاً مشاهده می‌شود، نه تزریق/handled. توافق native/WPF، هندسهٔ تب‌ها و تک‌تب فعال، ثابت‌ماندن Text Size و LayoutTransform، workarea و maximize/restore و بازگشت موقعیت اولیهٔ پنجره بررسی می‌شود. مختصات منفی دستکاری نمی‌شوند. تصاویر فقط composite پنجرهٔ آزمایشی با DPI واقعی هستند، نه desktop capture.

حداقل دو نمایشگر مستقل، دو DPI متمایز، حداقل دو گذار DPI واقعی و دست‌کم یک DPI کسری لازم است؛ در Duplicate یا DPI یکسان، نتیجه blocked/fail می‌شود، نه پذیرش کاذب. هیچ تغییر OS configuration انجام نمی‌شود. سناریوی drag/touch فعال در لحظهٔ تغییر DPI، همهٔ فرم‌ها/گلیف‌ها/منوها و Narrator هنوز خارج از دامنهٔ این ابزارند؛ اصلاح source مربوط به آزادسازی capture را نباید با صرف حرکت پنجره آزموده‌شده تلقی کرد.

ساخت Desktop/WpfPanelChecks صفر خطا/هشدار؛ ۳۷ تست parser/encoding/process/source-contract، PolicyChecks، contract و font source guard محلی پاس. این تست‌های محلی اجرای native ویندوز نیستند. ZIP گزارش تازه لازم است. شواهد قدیمی f7f6de8 فقط همان revision و تک‌نمایشگر را تأیید می‌کنند. این مرحله محلی ثبت می‌شود، نه merge. بستهٔ ۳ باز و ۴ بسته باقی است؛ packageComplete در JSON عمداً false است تا بازبینی مستقل انجام شود.


## نسخهٔ چندنمایشگری ۲ — اصلاح workarea در خود برنامه
گزارش `20261219-100033-a1fcfad8` با ۸۸/۸۸ منبع مطابق `32a9b2c` و digest مطابق بررسی شد. پنج مرحلهٔ ساخت/رگرسیون پاس؛ دو گذار واقعی DPI96→168→96 و دو پیام واقعی، native/WPF مطابق، تب‌ها و maximize پاس، بازگردانی نهایی موقعیت/اندازه/DPI موفق. شکست فقط در مرحلهٔ نمایشگر ۱۷۵٪ برای normal/restore workarea بود: rect=(2064,81)-(4920,1181)، ابعاد۲۸۵۶×۱۱۰۰ در workarea=(1920,0)-(3840,1080). تصویر normal نمایشگر دوم بررسی شد (نه هر شش تصویر).

یافته: fit فقط در startup بود. اندازهٔ فیزیکی پیشنهادی probe هنگام گذار توسط WPF نسبت به DPI جدید تغییر می‌کرد و کنترل production برای نگه‌داشتن normal/restore در فضای مقصد وجود نداشت. نسخهٔ۲ در FormWindow پس از OnDpiChanged، یک fit coalesced در ApplicationIdle پس از اعمال پاسخ WPF زمان‌بندی می‌کند؛ هنگام StateChanged به Normal هم همان بررسی انجام می‌شود. Maximize همچنان از guard قبلی پیروی می‌کند؛ native WM_DPICHANGED دستکاری/handled نشده است.

MinWidth/MinHeight از حداقل طراحی و ظرفیت منطقی مقصد محاسبه می‌شوند؛ مختصات global همواره physical می‌مانند، فقط اندازهٔ پنجره به DIP تبدیل می‌شود. DpiWindowPlacement.Fit همان مستطیل مناسب را دست‌نخورده نگه می‌دارد و فقط overflow را کوچک/جابه‌جا می‌کند؛ origin منفی پشتیبانی شده است. شمارندهٔ فقط‌خواندنی production در JSON probe ثبت می‌شود؛ خود probe متد fit را صدا نمی‌زند و Place/توالی حرکت، tolerance=4px، Inside، دو DPI متفاوت، دو رویداد واقعی و شروط maximize/restore آن نسبت به نسخهٔ۱ شل یا تغییر نکرده‌اند.

summary قبلاً crossMonitorTested را فقط در صورت قبولی کل probe true می‌کرد؛ اکنون وقوع واقعی گذار مستقل از خطای هندسه ثبت می‌شود و علت BLOCKED/جزئیات خطا در summary نیز حفظ می‌شود. false بودن summary قبلی به معنای عدم وقوع گذار در JSON تفصیلی نبود.

اعتبارسنجی محلی: Desktop/WpfPanelChecks صفر خطا/هشدار، ۴۵ تست parser/encoding/process/source-contract، ۳۶۰۰ حالت clamp production با origin منفی/نمایشگر کوچک/اندازه‌های مختلف و idempotence، رگرسیون rect گزارش‌شده، و invalid input/overflow پاس. PolicyChecks قبلی و source/contract guard پاس. این‌ها اجرای واقعی Windows نیستند؛ نسخهٔ۲ باید روی همان100/175 با گزارش و تصاویر بازآزمایی شود. نیازی به تغییر Scale یا Text Size نیست. هیچ تنظیم OS تغییر نمی‌کند.

بستهٔ۳ هنوز باز؛ چهار بسته باقی؛ بستهٔ۴ شروع نشده؛ تغییرات این مرحله محلی و نه main هستند.
