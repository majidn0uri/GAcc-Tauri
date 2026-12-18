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
