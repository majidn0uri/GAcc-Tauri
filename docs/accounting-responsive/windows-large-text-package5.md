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

## گزارش native fdf8ea78 — خودکار پاس، پذیرش بصری جزئی باز
۹۳ هش و digest منابع fa57d6a مطابق bundle؛ شش مرحله exit0/no-timeout/EOF؛ چهار case،۲۸ اندازه‌گیری fit/visible،۱۶ input batch کامل با foreground متعلق به تست؛ override پاک شد و خطا صفر. OS factor واقعی۱ بود؛225 تزریق داخل برنامه است، نه OS225. raw گزارش دست‌نخورده است. هفت PNG نمونه بازبینی شد؛ تم خوانا و بدون بریدگی واضح، ولی تصاویر واحدها افقی آینه‌ای‌اند. از این شواهد نمی‌توان آینه‌ای‌بودن محصول را از اثر RenderTargetBitmap روی ریشهٔ RTL تفکیک کرد؛ پذیرش بصری واحدها داده نشد. capture مستقل native فقط HWND متعلق به آزمون، با timeout و کنترل اعتبار، لازم است؛ صرف flip تصویر راه اثبات نیست. تست موفق عمومی100/175/NVDA یا ماتریس حاضر برای تکرار صرف درخواست نشود. edge/dialog/browser همچنان بازند؛ بسته۵ ادغام نشود.

## گام تازه — capture مستقل بومی + گوشه‌ها، بدون تکرار baseline
ابزار RUN-POPUP-EDGES.cmd آماده شد: فقط INJECTED225 و هشت حالت تازه (دو popup × چهار گوشهٔ پنجرهٔ مادر در WorkArea فعلی). SetWindowPos فقط HWND خود برنامه، بدون resize؛ بررسی containment در WorkArea مانیتور واقعی هر popup، نه تحمیل مانیتور اولیه؛ ثبت موقعیت واقعی والد و popup. عکس WPF بدون تغییر حفظ می‌شود و PrintWindow مستقل در PowerShell بدون پنجره، با تطبیق PID/visibility/bounds قبل و بعد و guard خروجی خالی ثبت می‌شود. نه CopyFromScreen/desktop search داریم و نه flip/rotate تصویر. PrintWindow چاپ HWND است، نه اثبات بصری مستقل از هر نوع رفتار چاپ WPF؛ نتیجه/خوانایی و مقایسهٔ دو روش باید در Windows بررسی شود. شکست/black capture پاس نیست.

timeout helper۱۲ثانیه، خروج پس از kill۳ثانیه و EOF۲ثانیه؛ runner نیز timeout مستقل دارد. موقعیت پنجرهٔ متعلق به تست و override متن بازگردانی و بررسی می‌شوند. رضایت‌نامهٔ اجرا این جابه‌جایی/تصویربرداری popup-only را صریح می‌گوید؛ هیچ تغییر OS Text Size/Scale/WorkArea، launch صفحه‌خوان یا ضبطی وجود ندارد. چهار parent anchor به معنی آزمون هر popup در هر چهار لبه نیست. ماتریس baseline/انتخاب قبلی، تست100/175 یا NVDA تکرار نمی‌شود. شواهد محلی: build صفرخطا/هشدار؛۲۸ تست edge harness،۲۲ تست popup harness قبلی،۶۹ رگرسیون keyboard و source font/audit2 پاس. PrintWindow/native edge در Windows هنوز اجرا نشده و بسته۵ باز است. این مرحله ادعای رفع مشکل محصول ندارد؛ برای تعیین منشأ آینه‌ای‌شدن ابزار تشخیصی افزوده شده است.

## نتیجهٔ اجرای6b6bc0c3 — ابهام آینه‌ای‌شدن در capture رفع شد
۹۸ هش/digest با9e79a83 مطابق؛۶stage،۸case،۵۶اندازه‌گیری fit/visible و۱۶input batch کامل با foreground متعلق به تست؛ همهٔ Escape/focus-return و containment در WorkArea مانیتور popup موفق؛ موقعیت والد/override بازگشتند. چهار تصویر مستقیم شامل WPF و native واحدها و native تم بازبینی شد. فارسی واحدها در PrintWindow صحیح و در RenderTargetBitmap قبلی آینه است؛ هش RGB تصاویر بومی هر منو در چهار موقعیت یکسان است. تصاویر اصلی دست‌نخورده‌اند؛ هیچ flip برای پذیرش اعمال نشده و اصلاح RTL محصول لازم تشخیص داده نشد. پذیرش جزئی برای همین anchorها/دو منو/INJECTED225 ثبت شد، نه OS225/تمام لبه‌ها/سایر مانیتورها. منو در موقعیت پایین به لبهٔ پایین صفحه نرسید؛ forced flip یا اسکرول ناشی از کمبود ارتفاع اثبات نشده است. آزمون موفق تکرار نشود. UI کمکی/ورود/خطا و وب/سایر boundaryهای لازم باقی‌اند؛ بسته۵ باز، دو بسته۵/۶ مانده، main تغییر نکرد.
