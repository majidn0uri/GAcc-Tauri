# ممیزی۲ — بستهٔ۵: متن درشت در منوها/پنجره‌های کمکی (باز)

پیش‌نیاز: بستهٔ۴ با حذف صریح Narrator از دامنه و پذیرش قبلی کیبورد/NVDA ادغام شد: DotNet PR40 / main 0b59b1f؛ Tauri PR27 / main 096d683. دو بسته۵/۶ باقی‌اند؛ ممیزی۳ شروع نشده است.

## شروع بررسی و اصلاح اول
در OnChooseTheme، ردیف افقی Width262 و label با Width143 رشد متن را محدود می‌کردند؛ ریسک سورس است نه اثبات بریدگی native. اصلاح اولیه: Grid با ستون‌های مستقل check/label/swatches، حداقل عرض قبلی و label با MinWidth143/MaxWidth320، Wrap و بدون ellipsis، بدون ارتفاع ثابت. فونت DynamicResource و رفتار انتخاب/نام قابل‌دسترسی حفظ شدند. این تغییر هنوز روی Windows اعتبارسنجی نشده است.

## موجودی و کار باقی‌مانده
- ContextMenu تم: تمام نام‌ها، انتخاب با کیبورد، اسکرول عمودی در فضای کم، جای‌گیری چهار لبه و عدم بریدگی label/check/swatches.
- Popup واقعی UnitSelector در FormWindow.xaml: Border Width232 و ScrollViewer MaxHeight320؛ wrap/شمارنده/فوکوس/فرمان در متن درشت هنوز نیازمند بررسی است.
- LoginWindow و خطاهای MessageBox: مسیرهای واقعی محصول جدا از پنجره‌های ساختگی diagnostics بررسی شوند. شمارش دقیق دیالوگ‌های قابل‌دسترسی هنوز نهایی نیست؛ نبود ShowDialog به‌تنهایی اثبات نبود دیالوگ نیست.
- web React/Blazor: منوها/دیالوگ‌های واقعی با متن درشت و فضای کم، نه صرف overflow سند؛ بررسی بعدی.
- native probe جدید باید شواهد rectangle و اندازهٔ متن کامل را در Popup root خودش بگیرد، نه فقط visual tree پنجرهٔ مادر؛ capture تصویر و اثر clipping/اسکرول/فوکوس مستقل. SetTestFactor فقط smoke است، نه شاهد تغییر واقعی OS.

## شواهد محلی
Build WPF موفق، صفر warning/error؛ ۸ قرارداد سورس منوی تم، consistency فونت و audit2-contract پاس. این‌ها native rendering نیستند. بستهٔ۵ باز، پذیرش/merge ندارد. آزمون موفق قبلی Text Size100/175 یا DPI/NVDA تکرار نشود؛ تغییر تنظیم سیستم یا نصب موتور صدا در این بسته مجاز نشده است. ابزار نهایی مسیرها را خودکار انجام دهد و timeout خروجی/فرزند مستقل داشته باشد؛ پرسشنامهٔ Tab دستی پذیرفته نیست.

## ادامه — منوی واحدها و probe جزئی خودکار
عنوان واحدها از ellipsis به Wrap تغییر کرد؛ اسکرول افقی در viewport فهرست صریحاً غیرفعال است تا عرضِ متن واقعاً محدود و چندخطی شود. command انتخاب به ItemsControl همان popup متصل شد، نه Window بیرون درخت popup. ورود فوکوس هنگام Opened و Escape با بازگرداندن فوکوس به UnitSelector اضافه شد. هیچ فرم/دادهٔ مالی یا تنظیم OS تغییر نمی‌کند. این اصلاحات هنوز native تأیید نشده‌اند.

ابزار RUN-LARGE-TEXT-POPUPS.cmd چهار حالت خودکار (تم/واحد × تنظیم فعلی فقط‌خواندنی/INJECTED225) را اجرا می‌کند؛ هر ردیف BringIntoView، اندازه‌گیری متن با TextBlock مستقل و تقاطع clip در درخت خود popup، تصویر popup-only، انتخاب و Escape با SendInput و بررسی رویداد UnitChosen. فوکوس اولیه و پیمایش ردیف‌ها برنامه‌ای‌اند، نه مسیر کامل Tab. تزریق225 شاهد OS225 نیست. بدون تکرار تست عمومی100/175 یا NVDA. build و probe دارای timeout فرایند و EOF مستقل۲ثانیه‌اند؛ شکست هم ZIP می‌سازد. منوهای وب در سورس ریسک nowrap/ellipsis و DialogContent بدون ارتفاع محدود دارند؛ هنوز اصلاح/رندر/پذیرش نشده‌اند.

شواهد محلی این مرحله: WPF build صفرخطا/هشدار؛ ۲۲ تست harness شامل اجرای واقعی تابع production برای success/failure/timeout و inherited-pipe در Linux؛ ۶۹ بررسی رگرسیون keyboard، ۸ قرارداد سورس منو و consistency فونت/audit2 قرارداد پاس. این‌ها قبولی Windows نیستند. نتیجهٔ native و تصاویر این نسخه هنوز دریافت نشده است. main همان بستهٔ۴ پذیرفته‌شده است؛ بستهٔ۵ باز و بدون merge.
