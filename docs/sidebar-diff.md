# مقایسهٔ سایدبار — نسخهٔ .NET (چپ) در برابر نسخهٔ من (راست)

منابع حقیقت:
- `pc/src/GAcc.Desktop/Views/FormWindow.xaml` — خطوط ۵۳۵–۶۰۰ (کمبو) و ۸۴۰–۹۷۰ (درخت)
- `pc/src/GAcc.Desktop/Theme/Palette.Olive.xaml` — رنگ‌های گرادیان
- `web/GAcc.Web/wwwroot/css/form.css` — `.f-unit-selector-btn`, `.f-grp`, `.f-grp-items`, `.f-item`

---

## ۱) کمبوی انتخاب واحد

| ویژگی | .NET | من (قبل) | من (بعد) |
|---|---|---|---|
| ارتفاع | **۳۸px** (`Height="38"`) | ~۳۴px (`py-1.5` + h-6) | **۳۸px** |
| پدینگ | **`6,5`** | `px-2 py-1.5` = ۸/۶ | **`6px 5px`** |
| شعاع | **۱۱px** | `rounded-xl` = ۱۲px | **۱۱px** |
| قاب | `SideCream` + `SideLine` ۱px | `bg-sidebar-mint` ❌ | **`SideCream` + border line** |
| hover | `BorderBrush → SideSage` | `hover:bg-sidebar-hover` ❌ | **border → sage** |
| badge | **۲۶×۲۶ · r9 · گرادیان** `#4E6A18→#3D5412` · متن `#EEF2E2` · fs13 bold | `h-6 w-6` = ۲۴ · `rounded-md` · `bg-sidebar-accent` تک‌رنگ · `text-2xs` | **۲۶×۲۶ r9 گرادیان fs13** |
| عنوان | **fs 12.5 · medium** `SideInk` | `text-xs` = ۱۲ bold | **12.5 medium** |
| زیرنویس | **fs 10** `SideMuted` | `text-2xs` = ۱۰ | ۱۰ ✓ |
| فاصلهٔ badge→متن | **`Margin 8,0,0,0`** | `gap-2` = ۸ | ۸ ✓ |
| شورون | `▾` fs9 · margin `6,0,2,0` | `ChevronDown h-3 w-3` (۱۲px) | **fs9 / ۱۰px** |

**تفاوت بصری اصلی در عکس ۲:** کمبوی من **کوتاه‌تر** بود، **پس‌زمینهٔ mint** داشت (نه cream با قاب)، و badge آن **مربع تک‌رنگ سبز تیره** بود نه گرادیان با گوشهٔ ۹px.

---

## ۲) درخت گروه/فرم

| ویژگی | .NET | من (قبل) | من (بعد) |
|---|---|---|---|
| **خط عمودی** | `Border Width=1.5` · `TreeLine #3D4448` · `Margin 21,2,0,4` · `Opacity .9` | ❌ **نداشت** | **دارد** |
| **زانوی افقی (تیک)** | `Width=10 Height=1.5` · `Margin 21,0,0,0` · رنگ `TreeLine` | ❌ **نداشت** | **دارد · ۱۰px** |
| **تیک آیتم فعال** | `Width=11` · `SideForest` (lime) | ❌ | **۱۱px lime** |
| **آخرین آیتم** | خط عمودی تا نیم‌ارتفاع (گوشهٔ L) | ❌ | **دارد** |
| padding آیتم | `Margin 34,0,4,0` + `Padding 8,5` | `pr-3 px-2 py-1.5` | **`margin-inline-start:34px` + `padding 8px 5px`** |
| پدینگ فهرست | `Padding 0,1,0,7` | `space-y-0.5` | **`1px 0 7px`** |
| آیتم فعال پس‌زمینه | **گرادیان `#39421F→#464F28`** | `bg-sidebar-lime-soft` تک‌رنگ ❌ | **گرادیان** |
| آیتم فعال متن | `SideInk #F2F4F5` · **Bold** | `text-sidebar-accent` (lime) ❌ | **`SideInk` bold** |
| آیتم عادی | `SideMuted` fs 12.5 | `text-sidebar-ink/85` = `#F2F4F5` ❌ | **`SideMuted`** |
| هاور | `SideItemHover #2D3336` · متن `SideForest` | `hover:bg-sidebar-hover` | ✓ + متن forest |
| شعاع آیتم | **۹px** | `rounded-lg` = ۱۴px ❌ | **۹px** |

**تفاوت بصری در عکس ۱ و ۳:** نسخهٔ .NET **خط عمودی و زانوی افقی** دارد (درخت واقعی)، نسخهٔ من فقط تودرفتگی (`pr-3`) داشت. و آیتم فعال .NET **گرادیان سبز تیره** است با متن روشن، نه سبز روشن.

---

## ۳) سرگروه (`.f-grp`)

| ویژگی | .NET / وب اصلی | من (قبل) |
|---|---|---|
| پدینگ | `5px 10px` | `px-1.5 py-1.5` = ۶/۶ ❌ |
| فاصله | `gap 8px` | `gap-1.5` = ۶ ❌ |
| **آیکن گروه** | **قرص ۲۲×۲۲ · r8** · `lime-soft` + `border #dcf47f66` · آیکن ۱۳px | ❌ **نداشت** |
| چورون | **۱۳×۱۳** · `stroke 1.9` · `moss` · rotate(−۹۰) | `h-3 w-3` = ۱۲ |
| متن | `ink-soft` (روشن!) | `text-sidebar-ink` ❌ |
| شمارش | — | `text-2xs` |

**تفاوت بزرگ:** .NET هر گروه یک **قرص آیکن رنگی ۲۲×۲۲** دارد. من نداشتم.

---

## ۴) توکن‌های گمشده در Tailwind

`web/src/themes/themes.css` این‌ها را تولید می‌کند:

```
--side-active-0 / --side-active-1   (گرادیان آیتم فعال)
--side-badge-0  / --side-badge-1    (گرادیان badge)
```

ولی `web/tailwind.config.js` **هیچ‌کدام را نداشت** — پس کد من نمی‌توانست استفاده کند و رنگ تک‌رنگ گذاشت. این ریشهٔ تفاوت گرادیان است.

---

## ۵) ایرادهای پنهانی که در عکس‌ها دیده نمی‌شدند

این‌ها با خواندن توکن‌های تم پیدا شدند، نه از تصاویر:

| # | ایراد | اثر بصری | اصلاح |
|---|---|---|---|
| ۱ | `--side-badge-0/1` در `themes.css` روی **رنگ‌های accent روشن** بود (`#C9E08C/#A9C46A`) | badge کمبو **لیمویی روشن با متن تیره** — دقیقاً برعکس WPF | `#4E6A18 → #3D5412` |
| ۲ | `--side-badge-ink` = `210 10% 11.8%` (تیره) | متن badge سیاه روی زیتونی، ناخوانا | `#EEF2E2` |
| ۳ | `--side-active-1` = `--side-active-0` | گرادیان آیتم فعال **تخت** | `#464F28` |
| ۴ | توکن‌های `badge-0/1` و `active-0/1` در `tailwind.config.js` **اعلام نشده بودند** | کد مجبور بود تک‌رنگ بگذارد | ۴ توکن اضافه شد |
| ۵ | کلاس برهنهٔ `border` روی کمبو | رنگ پیش‌فرض `#e5e7eb` → **هالهٔ سفید** روی سایدبار تیره | `border-sidebar-line` |
| ۶ | `hover:bg-white/80` روی سرگروه | لکهٔ سفید کورکننده | `bg-sidebar-hover` (#2D3336) |
| ۷ | `text-ink-soft` (توکن **سراسری**) | در تم روشن تیره، روی سایدبار ناخوانا | `text-sidebar-ink-soft` |
| ۸ | `text-sidebar-ink/85` روی آیتم عادی | روشن‌تر از .NET | `text-sidebar-muted` |
| ۹ | `var(--tree-line)` سراسری | در تم روشن خط نامرئی | `hsl(var(--side-tree-line))` |
| ۱۰ | **کد فرم داخل ردیف** (`AGR-01 1 فرم`) | ردیف شلوغ؛ .NET فقط ToolTip | حذف شد |
| ۱۱ | `border-r-2` + `bg-sidebar-lime-soft` | «قرص قاب‌دار» که کاربر دیده بود | گرادیان + `font-bold` |
| ۱۲ | `rounded-lg` (۱۴px) روی آیتم | .NET ۹px | `9px` |
| ۱۳ | `marginInlineEnd: 4` نبود | آیتم به لبهٔ سایدبار می‌چسبید | `4px` |

## ۶) تأیید اندازه‌گیری‌شده در مرورگر

با Playwright روی بیلد تولیدی (`vite preview`) اندازه‌گیری شد:

```
combo      h=38   radius=11px   border=rgb(58,64,69)
badge      26×26  radius=9px    bg=linear-gradient(135deg, rgb(78,106,24), rgb(61,84,18))
badge ink  rgb(238,242,226)
active bg  linear-gradient(90deg, rgb(57,66,31), rgb(67,79,40))
active r   9px    color=rgb(242,244,245)
tick cur   11px   rgb(201,224,140)      ← SideForest
tick idle  10px   rgb(58,64,69)         ← TreeLine
spine      x=1391 (۲۱px از لبهٔ راست، RTL)
li pad     34px inline-start
```
