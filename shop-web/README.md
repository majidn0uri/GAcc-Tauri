# بازارگاه — سایت فروشگاهی

فروشگاه اینترنتی «همه‌چیز» که **دو بار** ساخته شده است: یک‌بار با Blazor در مخزن
`GAcc-DotNet` و یک‌بار با React در مخزن `GAcc-Tauri`. هر دو باید **عیناً یکسان**
دیده شوند؛ این سند قراردادِ نگه‌داشتنِ آن برابری است.

## قاعدهٔ طلایی

> هر تغییر ظاهری یا رفتاری باید **در هر دو نسخه** اجرا شود. اگر یکی بی‌تغییر بماند،
> `parity-final.mjs` در اولین اجرا آن را لو می‌دهد.

## جایگاه‌ها و پورت‌ها

| نسخه | مخزن | مسیر | فناوری | پورت dev | پورت preview | اجرا |
|---|---|---|---|---|---|---|
| .NET | `GAcc-DotNet` | `shop/GAcc.Shop.Web` | Blazor Server (net10.0) | ۵۲۸۰ | — | `run-shop.bat` |
| React | `GAcc-Tauri` | `shop-web` | React 18 + Vite 6 + TS | ۵۱۷۴ | ۴۱۷۴ | `run-shop.sh` / `run-shop.bat` |

پورت‌ها با برنامهٔ حسابداری (۵۲۷۹/۵۰۹۲ و ۵۱۷۳/۴۱۷۳) عمداً **فرق** دارند تا هر دو
بتوانند هم‌زمان بالا باشند و «دکمهٔ اجرای جدا» معنادار باشد.

## ساختار فایل‌ها — آینهٔ یکدیگر

| نقش | .NET | React |
|---|---|---|
| قرارداد داده | `wwwroot/data/shop.json` | `public/data/shop.json` |
| مدل داده | `Data/ShopCatalog.cs` | `src/data.ts` |
| سبد خرید | `Data/CartStore.cs` | `src/cart.ts` |
| استایل (تنها منبع ظاهر) | `wwwroot/css/shop.css` | `src/assets/shop.css` |
| آیکن‌ها | `Components/Shared/Glyph.razor` | `src/components/Glyph.tsx` |
| کارت محصول | `Components/Shared/ProductCard.razor` | `src/components/ProductCard.tsx` |
| پوسته (هدر/فوتر) | `Components/Layout/ShopLayout.razor` | `src/components/ShopLayout.tsx` |
| صفحهٔ اصلی | `Components/Pages/ShopHome.razor` | `src/pages/ShopHome.tsx` |
| فهرست | `Components/Pages/ShopList.razor` | `src/pages/ProductList.tsx` |
| جزئیات | `Components/Pages/ProductDetail.razor` | `src/pages/ProductDetail.tsx` |
| سبد | `Components/Pages/ShopCart.razor` | `src/pages/Cart.tsx` |
| ۴۰۴ | `Components/Pages/NotFound.razor` | `src/pages/NotFound.tsx` |

## سه قرارداد مشترک — عوض نکنید بدون عوض کردن هر دو طرف

### ۱) دادهٔ کاتالوگ: `shop.json`

هر دو نسخه **دقیقاً همین فایل را** می‌خوانند. شکل آن:

```
store / hero / categories[] / products[] / sortOptions[] / footer
```

مهم‌ترین فیلدها: `id, name, category, price, oldPrice, rating, reviews, badge, color, glyph, desc`.

### ۲) کلید سبد خرید: `bazargah.cart.v1`

```json
{ "P-1007": 1, "P-1001": 2 }
```

سبدِ ساخته‌شده در یک نسخه، وقتی این مقدار در دیگری وارد شود، **همان‌طور** نمایش
داده می‌شود — تست‌شده.

### ۳) قالب اعداد

ارقام باید **یونیکدِ فارسی** باشند، نه ارقام لاتینی که فونت با `ss02` شبیه‌شان می‌کند.
تفاوت رندرِ این دو ۱ پیکسل است و همان، برابری پیکسلی را می‌شکند.

| | .NET | React |
|---|---|---|
| عدد صحیح + جداکننده «٬» | `Num.Fa(1234)` → `۱٬۲۳۴` | `faNum(1234)` → `۱٬۲۳۴` |
| یک رقم اعشار با «٫» | `Num.OneDecimal(4.62)` → `۴٫۶` | `faOneDecimal(4.62)` → `۴٫۶` |

> **دام .NET:** `value.ToString("N0", fa-IR)` ارقام **لاتین** می‌دهد؛ culture فقط
> جداکننده را عوض می‌کند. همیشه از `Num.Fa` استفاده کنید.

## هزینهٔ ارسال

بالای **۵۰۰٬۰۰۰** تومان رایگان؛ وگرنه **۴۹٬۰۰۰** تومان. همان اعداد در
`CartStore.Shipping` و `shippingOf()`.

## آزمون برابری

```bash
# هر دو سرور بالا باشند، سپس (مسیر نسبت به ریشهٔ مخزن است):
cd <repo> && node shop-web/tools/parity-final.mjs   # انتظار: ۸ بار IDENTICAL (0.0000%)
cd <repo> && node shop-web/tools/e2e-shop.mjs       # انتظار: 36 identical, 0 mismatched
```

`parity-final.mjs` یک «repaint اجباری» انجام می‌دهد: مرورگر متنِ داخل `<select>` را
گاهی در اولین رنگ‌آمیزی با raster قدیمی نگه می‌دارد که با هر تعامل واقعی کاربر پاک
می‌شود؛ بدون این کار ۲۶۹ پیکسل تفاوتِ کاذب در ستون مرتب‌سازی گزارش می‌شد.

## نکات فنی که وقت گرفتند

- **ضدفورجانس:** بدون `app.UseAntiforgery()` هر درخواست Blazor با Interactive Server
  خطای ۵۰۰ می‌دهد (`contains anti-forgery metadata`).
- **سبد در `Scoped` گم می‌شود:** سرویس Scoped با هر بارگذاری کامل صفحه (F5 یا باز
  کردن مستقیم نشانی) از بین می‌رود. راه‌حل: `localStorage` + `InitAsync()` در
  `OnAfterRenderAsync` (چون در prerender هنوز JS نیست).
- **مسیرهای ناشناخته:** Blazor با `UseStatusCodePages` بدنهٔ خالی برمی‌گرداند. باید
  `@page "/{*path:nonfile}"` با پارامتر `Path` و `@layout Layout.ShopLayout` روی صفحهٔ
  ۴۰۴ باشد تا هم قالب داشته باشد هم با React یکی شود.
- **پیام موفقیت پرداخت:** نباید داخل ستون جمع‌بندی باشد، چون آن ستون با خالی‌شدن سبد
  پنهان می‌شود و پیام هرگز دیده نمی‌شد. در `_done` بالای صفحه است.
- **`FocusOnNavigate`:** یک کادر فوکوس سفید دور `h1` می‌گذارد؛ برای همین برداشته شد
  و `h1:focus` خنثی شد.
