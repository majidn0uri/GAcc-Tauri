# ابزارهای آزمون فروشگاه

این دو اسکریپت روی **هر دو** نسخه اجرا می‌شوند و نتیجه را مقایسه می‌کنند:

| فایل | کار |
|---|---|
| `parity-final.mjs` | اسکرین‌شات تمام‌صفحه از ۸ حالت، مقایسهٔ پیکسلی Blazor (:5280) با React (:5174) |
| `e2e-shop.mjs` | ۳۶ گام تعاملی (افزودن، کم/زیاد کردن، فیلتر، جست‌وجو، مرتب‌سازی، سبد، پرداخت، F5، ۴۰۴) روی هر دو و مقایسهٔ نتیجه |

پیش‌نیاز: هر دو سرور بالا باشند.

```bash
# .NET
cd extracted/ai && dotnet run --project shop/GAcc.Shop.Web --urls http://0.0.0.0:5280
# React
cd gacc && npm run shop:dev        # → 5174

# آزمون
cd gacc && node shop-web/tools/parity-final.mjs
cd gacc && node shop-web/tools/e2e-shop.mjs
```

خروجی مطلوب: `IDENTICAL (0.0000%)` برای هر ۸ صفحه و `36 identical, 0 mismatched`.

اسکرین‌شات‌های مقایسه در `shop-web/tools/_shots/` ساخته می‌شوند و نباید commit شوند.
