# نوار تب — ممیزی کامل در برابر `FormTabsHost`

منابع: `Theme/FormTabs.xaml` (قالب)، `Core/FormTabsMetrics.cs` (هندسه)،
`Core/FormTabsViewport.cs` (چیدمان/اسکرول)، `Controls/FormTabs/*.xaml(.cs)` (تب)

---

## ساختار سطح (Canvas)

`FormTabsHost` یک `Canvas` فیزیکی **LTR** با `ClipToBounds=True` است.
فرزندانش با ZIndex صریح:

| عنصر | ZIndex | Canvas.Top | نقش |
|---|---|---|---|
| `ScrollRail` (Grid) | **7** | 0 | ریل اسکرول: فلش چپ ۱۸ + شیار + فلش راست ۱۸ · ارتفاع ۱۲ · `Canvas.Left=6` |
| `Neck` | **5** | محاسبه‌شده | گردن چسباندن تب فعال به کارت |
| `CardPresenter` | **4** | **45.5** | کارت واقعی فرم (Content) |
| همهٔ تب‌ها | **3** | — | تب‌های عادی |
| **تب فعال** | **6** | — | بالاتر از گردن و کارت |
| `HeaderInput` | 2 | 0 | شفاف، ارتفاع **48.5**، برای فوکوس و کلید چپ/راست |

`HeaderHeight = ScrollRowHeight(12) + RowGap(6) + TabRowHeight(30.5) = 48.5`

---

## ویژگی‌هایی که در پیاده‌سازی من **نبود**

### ۱) گردن (Neck) — نه یک نوار، دو fillet مقعر
`FormTabNeck`:
```
insetInlineStart: -Radius (۷px بیرون‌تر از لبهٔ تب)
body: Fill در [Radius, 0, BodyWidth, Radius]
fillet چپ:  Exclude(مربع, بیضی بیرونی)      → Fill
             Exclude(بیضی بیرونی, بیضی داخلی) → Line
fillet راست: همان آینه‌شده
```
- `Radius = height` (ارتفاع گردن)، ارتفاع = `cardTop + 3 − tabBottom`
- بیضی داخلی = `Radius − 3` → یعنی **خط ۳px روی کمان** حفظ می‌شود
- `BodyWidth = tabWidth − 2×3`

من فقط یک `span` با ماسک گذاشتم — fillet‌ها و خط ۳px روی کمان رسم نشدند.

### ۲) تب فعال ۶.۵px بالا می‌آید، تب‌های عادی ۶.۵px پایین‌ترند
```
top = TabRowTop + (active ? 0 : ActiveLift)
```
`TabRowTop = 18`، `ActiveLift = 6.5`. یعنی شبکهٔ تب **هم‌تراز پایین نیست** — تب‌ها از بالا چیده می‌شوند و فقط فعال کامل بالا می‌آید.

من `alignSelf: flex-end` گذاشتم که دقیقاً برعکس است: غیرفعال‌ها پایین می‌نشینند.

### ۳) hover تب غیرفعال = بالا آمدن ۳px
```csharp
RenderTransform = !IsActive && IsMouseOver
    ? new TranslateTransform(0, -FormTabsMetrics.Border)  // -3
    : Transform.Identity;
```
**هیچ جاوبند افقی، هیچ تغییری در extent.** من `hover:bg-sand` گذاشتم که در .NET نیست.

### ۴) آیکن: ۳ سطح شفافیت
```
IsActive ? 1 : IsMouseOver ? .95 : .7
```
من `opacity-70` ثابت گذاشتم.

### ۵) عرض تب فقط با فونت **weights** سنجیده می‌شود
```csharp
MeasuredWidth = ceil(max(Measure(Normal), Measure(Bold))) + 66
```
`66` = ۳(قاب کناره) + ۱۱(padding) + ۱۳(آیکن) + ۵ + ۵ + ۱۵(بستن) + ۳(callback).
یعنی تب در حالت bold هم **جا نمی‌زند**. من `max-w-40 truncate` گذاشتم که پهنای طبیعی را رها می‌کند.

### ۶) ToolTip = «برچسب · کد»
```csharp
ToolTip = tab.Label + " · " + tab.Code;
```
من هیچ ToolTip‌ای نگذاشتم.

### ۷) فوکوس کیبورد: کادر خط‌چین ۳px داخل صورت
`TabKeyboardFocus`: `Rectangle Margin="5,4,5,3" Radius 3 Stroke=ForestDeep StrokeDashArray="2,2"`
من هیچ کادر فوکوسی نداشتم.

### ۸) دکمهٔ بستن: مرز جدا از دکمهٔ فعال‌ساز
```xml
<!-- SIBLINGS, never a close Button nested inside an activation Button. -->
```
من `<span role="presentation">` داخل `div role="tab"` گذاشتم — یعنی بستن **فرزند** تب است. در .NET دو دکمهٔ خواهرند.

بستن: `15×15`، شعاع `7`، `Background=Forest Opacity=.08`؛ hover → `#B3261E Opacity=.18`؛ فوکوس → `.25`.

### ۹) ریل اسکرول بالای تب‌ها — **ZIndex 7** (بالاتر از همه)
```
Grid: [فلش ۱۸] [Canvas شیار ۱۰] [فلش ۱۸]   ارتفاع ۱۲، Canvas.Left=6، Canvas.Top=0
thumb: Height 10 (hit) / visible 8 · CornerRadius 4 · Forest · Opacity .42
       عرض = clamp(track × viewport/extent, ≥18, ≤track)
```
- ریل فقط وقتی `HasOverflow` باشد: opacity 1 (وگرنه .35)، فلش‌ها `IsEnabled=false`
- `track = hostWidth − 58` (= ۶ + ۱۸ + ۵ + ... + ۵ + ۱۸ + ۶)
- **فلش چپ = بعدی (جلو)**، **فلش راست = قبلی (عقب)** — چون سطح فیزیکی LTR است
- فلش: پیکان ۷×۷، `stroke 1.2`، `StrokeStartLineCap/EndLineCap=Round`

من ریل اسکرول **نداشتم**؛ فقط `overflow-x: auto` بومی مرورگر.

### ۱۰) ماشین چیدمان دره‌ای (LTR با آفست مثبت)
```
Natural(i) = viewport − (28 + Σ(width[j]+4, j<i)) − width[i] + offset
left       = ViewportInset(28) + localLeft
```
- `ViewportInset = 2 × CardCornerRadius = 28` — تب‌ها ۲۸px از لبهٔ کارت فاصله دارند
- `ListEndInset = 28` در انتهای فهرست
- `TabGap = 4`

من `marginInlineStart: 14` گذاشتم — **نصف مقدار واقعی**.

### ۱۱) عرض تب حداقل ۶۰ و حداکثر = viewport
```csharp
width = Math.Min(Math.Max(60, measured), viewport)
```
من هیچ کف/سقفی نداشتم.

### ۱۲) اسکرول خودکار فقط برای تب **جدید**
```csharp
if (changed && memory.Visited && state.Change == Opened) { ...NewTabInset(6)... }
else if (_pendingUserSelection == activeCode && activeChanged) { ...حداقل حرکت... }
```
- تب جدید: اگر از لبه بیرون بزند، فقط ۶px داخل می‌شود
- انتخاب کاربر: اگر کاملاً دیده شود Δ=0؛ اگر کامل بیرون باشد هیچ حرکتی؛ اگر نیمه‌دیده باشد حداقل جابه‌جایی
- **انتخاب معمولی تب موجود هیچ‌وقت اسکرول نمی‌کند**

من `overflow-x: auto` گذاشتم که مرورگر خودش هر بار اسکرول می‌کند.

### ۱۳) بستن تب: fraction حفظ می‌شود
```csharp
if (Closed && oldMaximum > 1 && maximum > 1) {
    fraction = oldOffset / oldMaximum
    if (|offset/maximum − fraction| > .02) offset = maximum * fraction
}
```

### ۱۴) انیمیشن ۱۵۰ms با ease-out مکعبی
```csharp
progress = elapsed / 150
eased = 1 − (1 − progress)³
```
و اگر `SystemParameters.ClientAreaAnimation == false` → بدون انیمیشن.

### ۱۵) چرخ ماوس روی نوار تب
- `Shift` + چرخ → اسکرول افقی فوری (`delta/120 × 48`)
- چرخ ساده → یک قدم (next/previous)
- فقط اگر `Y ≤ HeaderHeight(48.5)`

### ۱۶) چرخ افقی (WM_MOUSEHWHEEL) — با hook ویندوز
فقط داخل ناحیهٔ نوار.

### ۱۷) کلید چپ/راست روی `HeaderInput`
```csharp
if (e.Key is Key.Left or Key.Right) { Step(e.Key == Key.Left); }
```

### ۱۸) درگ شیار با mouse و touch
`DragTarget` با مقادیر «یخ‌زده» شروع درگ؛ `EndDrag` روی `LostMouseCapture`، `IsDragging`، `WM_CANCELMODE`، و `Window.Deactivated`.

### ۱۹) لایه‌ها
`Ordinary=3 · Card=4 · Neck=5 · Active=6` — تب فعال **بالای** گردن است تا fillet دیده شود، و گردن بالای کارت.

### ۲۰) Clip تب‌های نیمه‌دیده
```csharp
clipLeft  = max(0, viewportLeft − tab.Left)
clipRight = min(tab.Width, viewportRight − tab.Left)
button.Clip = Rect(clipLeft, TabRowTop − tab.top, clipRight − clipLeft, TabRowHeight)
```
تب بیرون‌زده `Visibility.Hidden` می‌شود (نه حذف).

### ۲۱) دو تب سنجاق‌شده در دو انتها
```
PinnedLeft  = anchored && localLeft ≤ 1.5 && right < viewport − 1.5
PinnedRight = anchored && right ≥ viewport − 1.5 && localLeft > 1.5
```
یعنی وقتی تب فعال به لبهٔ ویوپورت چسبیده، سمت دیگر «فیل‌ها» پشت کارت می‌رود.

### ۲۲) گردن فقط وقتی تب فعال **نیمه‌دیده** است ساخته می‌شود
```csharp
if (active && localLeft + width > 0 && localLeft < viewport)
    neck = FormTabNeckBounds.Between(...)
```
اگر تب فعال کامل بیرون باشد، گردن `Collapsed`.

### ۲۳) DPI: بازسازی عرض‌های اندازه‌گیری‌شده
```csharp
OnDpiChanged → foreach(tab) button.Update(tab) → QueueLayout()
```
چون عرض بر اساس `PixelsPerDip` سنجیده می‌شود.
