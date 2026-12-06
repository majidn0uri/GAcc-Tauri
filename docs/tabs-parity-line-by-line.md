# مقایسهٔ جز‌به‌جز — نوار تب من در برابر .NET

هر ردیف: **منبع در .NET** (فایل:خط) ← **معادل در کد من** ← **وضعیت**.

وضعیت‌ها: ✅ یکسان · ⚠️ معادل با تفاوت ساختاری · ❌ غایب

---

## ۱. ثابت‌ها — `FormTabsMetrics.cs:11-30`

| ثابت | مقدار | من (`tab-viewport.ts:14-37`) | |
|---|---|---|---|
| `Border` | 3 | `border: 3` | ✅ |
| `TabHeight` | 24 | `tabHeight: 24` | ✅ |
| `ActiveLift` | 6.5 | `activeLift: 6.5` | ✅ |
| `TabRowHeight` | `TabHeight + ActiveLift` = 30.5 | `24 + 6.5` | ✅ |
| `ScrollRowHeight` | 12 | `scrollRowHeight: 12` | ✅ |
| `RowGap` | `2 * Border` = 6 | `rowGap: 6` | ✅ |
| `TabRowTop` | `ScrollRowHeight + RowGap` = 18 | `tabRowTop: 18` | ✅ |
| `HeaderHeight` | `TabRowTop + TabRowHeight` = 48.5 | `18 + 24 + 6.5` | ✅ |
| `CardTop` | `HeaderHeight - Border` = 45.5 | `cardTop: 45.5` | ✅ |
| `TabCornerRadius` | 9 | 9 | ✅ |
| `CardCornerRadius` | 14 | 14 | ✅ |
| `ViewportInset` | `2 * CardCornerRadius` = 28 | 28 | ✅ |
| `ListEndInset` | 28 | 28 | ✅ |
| `TabGap` | 4 | 4 | ✅ |
| `NewTabInset` | 6 | 6 | ✅ |
| `VisibleTolerance` | 28 | 28 | ✅ |
| `OrdinaryLayer`…`ActiveLayer` | 3/4/5/6 | 3/4/5/6 | ✅ |

> این ۲۰ مقدار **برنامه‌نویسی‌شده** با تست خودکار از خودِ فایل C# خوانده می‌شوند
> (`tools/check-tabs-parity.mjs`). هیچ‌کدام تایپ دستی نیست.

---

## ۲. `FormTabNeckBounds.Between` — `FormTabsMetrics.cs:32-68`

| خط .NET | عبارت | من (`tab-viewport.ts:89-110`) | |
|---|---|---|---|
| `height = max(2, cardTop + border − tabBottom)` | | `Math.max(2, cardTop + border - tabBottom)` | ✅ |
| `width = max(0, tabWidth − 2*border)` | | همان | ✅ |
| `Radius => Height` | | `radius = height` | ✅ |
| `Left => BodyLeft − Radius` | | `bodyLeft - radius` | ✅ |
| `Right => BodyLeft + Width + Radius` | | همان | ✅ |
| `BottomWidth => Width + 2*Radius` | | همان | ✅ |

---

## ۳. `FormTabRail` — `FormTabsMetrics.cs:70-88`

| تابع | .NET | من | |
|---|---|---|---|
| `Width` | `extent <= viewport+1 \|\| extent <= 0 → track` | همان | ✅ |
| | `min(track, max(18, track × max(.08, viewport/extent)))` | همان | ✅ |
| `Left` | `maximum <= 1 → 0` | همان | ✅ |
| | `max(0, track−thumb) × (1 − clamp(offset/maximum))` | همان | ✅ |
| `ClickTarget` | `track <= 0 → 0` | همان | ✅ |
| | `max(0,maximum) × (1 − clamp(x/track))` | همان | ✅ |
| **`DragTarget`** | **`free <= 0 \|\| maximum <= 1 → 0`** | **قبلاً `free <= 0 → offset` ❌** | **اصلاح شد** |
| **`StepTarget`** | **`Math.Round(tabWidth, AwayFromZero) + TabGap`** | **قبلاً `width + TabGap` بدون گرد کردن ❌** | **اصلاح شد** |

> دو انحراف واقعی بود که با خواندن دقیق پیدا شد و **اصلاح** شدند.
> تست: ۶۱ بردار عددی، همه یکسان.

---

## ۴. `FormTabsViewport.Reflow` — خط‌به‌خط

| .NET | من | |
|---|---|---|
| `viewport = max(0, hostWidth − 2*ViewportInset)` | همان | ✅ |
| `if (viewport <= 0) return _frame` | `if (viewport <= 0) return this.frame` | ✅ |
| **`switched = _section != state.Section`** | **قبلاً نبود ❌** | **اصلاح شد** |
| **`_sections` دیکشنری، حافظه per-section** | **قبلاً یک حافظهٔ سراسری ❌** | **اصلاح شد** |
| `switched → active=null, anchor=false, pending=null` | همان | ✅ |
| `changed = revision != _appliedRevision` | `!fromRefresh && revision !== appliedRevision` | ⚠️ افزودهٔ `fromRefresh` |
| `activeChanged → anchorLatched = false` | همان | ✅ |
| `w = measured ?? 120`, `min(max(60,w), viewport)` | همان | ✅ |
| `extent = 2*28 + Σw + 4*(n−1)` | همان | ✅ |
| `maximum = max(0, extent − viewport)` | همان | ✅ |
| `memory.Offset = clamp(offset, 0, maximum)` | همان | ✅ |
| `Closed && !switched && oldMax>1 && max>1 → fraction ±.02` | همان | ✅ |
| `Natural(i) = viewport − (28 + Σ(w+4)) − w[i] + offset` | همان | ✅ |
| `Opened && visited → NewTabInset 6` | همان | ✅ |
| `pendingUserSelection → حداقل حرکت` | همان | ✅ |
| `memory.Visited = true` **بی‌قید** | `memory.visited = true` بی‌قید | ✅ |
| `_appliedRevision = revision` | `this.appliedRevision = revision` | ⚠️ فقط در `fromRefresh=false` |
| `maximum<=1 \|\| idx<0 → anchor=false` | همان | ✅ |
| `anchorLatched` با `VisibleTolerance` | همان | ✅ |
| `localLeft = anchored ? clamp(nat, 0, max(0, viewport−w)) : nat` | همان | ✅ |
| `left = ViewportInset + localLeft` | همان | ✅ |
| `top = TabRowTop + (active ? 0 : ActiveLift)` | همان | ✅ |
| `PinnedLeft/PinnedRight` (۱.۵px) | همان | ✅ |
| `neck` فقط اگر تب فعال نیمه‌دیده | همان | ✅ |
| `clipLeft = max(0, ViewportLeft − tab.Left)` | همان | ✅ |
| `clipRight = min(tabWidth, ViewportRight − tab.Left)` | همان | ✅ |

### تفاوت‌های عمدی

| مورد | .NET | من | چرا |
|---|---|---|---|
| `LastNavigation` trace | `FormTabsNavigationTrace` ثبت می‌شود | **ندارد** | فقط برای شواهد تست بومی؛ در وب بی‌مصرف |
| `state.Revision` | شمارندهٔ واقعی snapshot | `revisionRef` + `fromRefresh` | React به‌جای مقایسهٔ snapshot، رندر را بازپخش می‌کند |
| `FormTabsChange.SectionRestored / Catalogue` | دو نوع تغییر اضافی | فقط ۴ نوع اصلی | این دو در وب معنا ندارند |

---

## ۵. `FormTabsHost.ApplyLayout` — `FormTabsHost.cs:200-240`

| .NET | من (`tab-strip.tsx`) | |
|---|---|---|
| `HeaderInput.Width = ActualWidth` | عرض `100%` روی ریشه | ✅ |
| `ScrollRail.Width = max(0, ActualWidth − 12)` | `width: max(0, hostWidth − 12)` | ✅ |
| `CardPresenter.Width = ActualWidth` | کارت `flex-1` | ⚠️ |
| **`CardPresenter.Height = max(0, ActualHeight − CardTop)`** | **`flex-1`** | ⚠️ معادل تقریبی |
| `button.Width = tab.Width` | `width: p.width` | ✅ |
| `Canvas.SetLeft(button, tab.Left)` | `left: p.left` | ✅ |
| `Canvas.SetTop(button, tab.Top)` | `top: p.top` | ✅ |
| `ZIndex active ? 6 : 3` | `p.active ? 6 : 3` | ✅ |
| `clipLeft/clipRight → RectangleGeometry` | `clipPath: inset(...)` | ⚠️ |
| `Visibility.Hidden` وقتی بیرون | `visibility: hidden` | ✅ |
| `Neck.Width/Height/Radius/BodyWidth` | props روی `Neck` | ✅ |
| `Neck.Visibility.Collapsed` بدون گردن | `frame.neck && <Neck>` | ✅ |

---

## ۶. `SyncThumb` — `FormTabsHost.cs:243-253`

| .NET | من | |
|---|---|---|
| **`track = max(0, ActualWidth − 58)`** | **قبلاً `hostWidth − 58` ❌** | **اصلاح شد → `hostWidth − 12 − 58`** |
| `width = FormTabRail.Width(...)` | `rail.width(...)` | ✅ |
| `Canvas.SetLeft(RailThumb, FormTabRail.Left(...))` | `left` | ✅ |
| `Opacity = HasOverflow ? 1 : .35` | همان | ✅ |
| `Cursor = HasOverflow ? Hand : Arrow` | همان | ✅ |
| `Next/Previous.IsEnabled = HasOverflow` | `disabled={!over}` | ✅ |

> `ActualWidth` در `SyncThumb` **عرض خودِ ScrollRail** است، نه میزبان. من عرض
> میزبان را می‌دادم — ۱۲px خطا.

---

## ۷. `FormTabs.xaml` — قالب ظاهری

| عنصر | .NET | من | |
|---|---|---|---|
| سطح | `<Canvas ClipToBounds FlowDirection=LeftToRight>` | `dir="ltr"` + `overflow` | ✅ |
| `HeaderInput` | `H=48.5`, `ZIndex=2`, `Background=Transparent`, `Focusable` | ریشه `tabIndex=-1` + `onKeyDown` | ⚠️ بدون لایهٔ شفاف جدا |
| `CardPresenter` | `Top=45.5`, `ZIndex=4`, `FlowDirection=RightToLeft` | کارت `marginTop: -(48.5−45.5)` | ✅ |
| `Neck` | `ZIndex=5` | `zIndex: 5` | ✅ |
| `ScrollRail` | `Left=6`, `H=12`, `ZIndex=7` | `left: 6`, `height: 12`, `zIndex: 7` | ✅ |
| — فلش | `18×10`, `borderRadius 4`, `Cream`, `Muted` | همان | ✅ |
| — پیکان | `Path 7×7`, `stroke 1.2`, `LineCap=Round` | `svg 7×7 strokeWidth 1.2 strokeLinecap round` | ✅ |
| — شیار | `Canvas H=10`, `Margin 5,0` | `height: 10`, `gap: 5` | ✅ |
| — thumb ضربه | `Height=10`, `Transparent` | `height: 10`, `transparent` | ✅ |
| — thumb دیداری | `Height=8`, `r=4`, `Forest`, `Opacity .42` | همان | ✅ |
| — فلش غیرفعال | `Opacity .35` | `opacity: over ? 1 : 0.35` | ✅ |

---

## ۸. `FormPageTabButton.xaml` — صورت تب

| مورد | .NET | من | |
|---|---|---|---|
| ارتفاع | `24` | `height: M.tabHeight` | ✅ |
| `FlowDirection` | `LeftToRight` روی UserControl | `dir` از سطح، تب `rtl` | ⚠️ معکوس |
| فونت | `11.5`, `FaFont` | `fontSize: 11.5` | ✅ |
| padding | `11,0` | `paddingInlineStart: 11` | ✅ |
| Face | `BorderThickness 3,3,3,0`, `r 9,9,0,0` | `borderTop/Inline 3px` + `r 9 9 0 0` | ✅ |
| فعال | `Mint` bg, `ForestDeep` fg, `LineStrong` border, `Bold` | همان | ✅ |
| هاور غیرفعال | `Sand` bg, `Ink` fg | `hsl(var(--sand))` + `muted` ⚠️ | ⚠️ رنگ متن `Ink` نشد |
| ستون‌ها | `13 / 5 / * / 5 / 15` | `gap: 5` + `width 15` | ⚠️ ستون ۵ بعد از متن حذف |
| آیکن | `Viewbox 13×13`, `Opacity .7` | `svg 13×13`, `opacity` | ✅ |
| آیکن path | `M7,2.2 L12,4.6 …` | همان رشته | ✅ |
| `UpdateHover` آیکن | `1 / .95 / .7` | `glyph` | ✅ |
| `RenderTransform` هاور | `TranslateY(−3)` غیرفعال | `translateY(-3px)` | ✅ |
| `ToolTip` | `Label + " · " + Code` | `title={...}` | ✅ |
| بستن | `15×15`, `r 7`, `Forest @ .08` | همان | ✅ |
| بستن هاور | `#B3261E @ .18` | همان | ✅ |
| بستن فوکوس | `Opacity .25` | **ندارد** | ❌ |
| خواهر بودن بستن | `SIBLINGS` | `<button>` داخل `div[role=tab]` | ⚠️ HTML اجازهٔ nesting نمی‌دهد |
| `TabKeyboardFocus` | `Margin 5,4,5,3`, `r 3`, `StrokeDashArray 2,2` | `inset 4px 5px 3px 5px`, dashed | ✅ |
| عرض | `ceil(max(Normal,Bold)) + 66` | `Math.ceil(w) + 66` با probe دو وزنی | ✅ |
| `AutomationProperties` | Name/Id/ItemStatus | `aria-label`, `aria-selected` | ⚠️ معادل ARIA |

---

## ۹. تعامل‌ها — `FormTabsHost.cs:300-416`

| تعامل | .NET | من | |
|---|---|---|---|
| فلش بعدی/قبلی | `Step(true/false)` | `step(...)` | ✅ |
| کلیک شیار | `ClickTarget` + `AnimateTo` | `onTrackClick → animateTo` | ✅ |
| درگ شیار | `StartDrag/DragTo/EndDrag` با `CaptureMouse` | `setPointerCapture` | ✅ |
| `LostMouseCapture` | `EndDrag` | `onPointerCancel` | ✅ |
| `WM_CANCELMODE` | `EndDrag` | **ندارد** | ❌ بومی |
| `Window.Deactivated` | `EndDrag + StopAnimation` | **ندارد** | ❌ بومی |
| کلید چپ/راست | روی `HeaderInput` | `onKeyDown` روی ریشه | ✅ |
| چرخ ماوس | یک قدم | `step(e.deltaY < 0)` | ✅ |
| چرخ + Shift | `offset + delta/120 × 48` **فوری** | همان | ✅ |
| چرخ افقی `WM_MOUSEHWHEEL` | هوک ویندوز | **ندارد** | ❌ بومی |
| انیمیشن | 150ms, `1−(1−p)³` | همان | ✅ |
| `ClientAreaAnimation` | اگر خاموش → پرش فوری | **`prefers-reduced-motion`** | ⚠️ نام متفاوت، رفتار یکسان |
| لمس | `ManipulationDelta` | **ندارد** (pointer event مرورگر) | ⚠️ |
| `OnDpiChanged` | بازسازی عرض‌ها | **ندارد** | ⚠️ ResizeObserver بخشی را پوشش می‌دهد |

---

## ۱۰. `FormTabsSession.cs` — مدل داده

| .NET | من | |
|---|---|---|
| `FormPageTab(Code, Label)` | `ShellTab { code, label }` | ✅ |
| `FormTabsChange` ۶ نوع | `Change` ۴ نوع | ⚠️ |
| `Open` → `added ? Opened : Selected` | `ui-store.openTab` | ✅ |
| `Close` → فعال بعدی = `min(index, count−1)` | `closeTab` — **باید بررسی شود** | ⚠️ |
| `View` snapshot اتمی | Zustand + selector | ✅ |
| `_revision++` | `revisionRef` | ✅ |

---

## ۱۱. چیزهایی که .NET دارد و من **عمداً** ندارم

| مورد | دلیل |
|---|---|
| `WM_MOUSEHWHEEL` hook | API ویندوز؛ در وب معنا ندارد |
| `WM_CANCELMODE`, `Window.Deactivated` | رویداد پنجرهٔ Win32 |
| `HwndSource` / `PresentationSource` | زیرساخت WPF |
| `UseLayoutRounding=false`, `SnapsToDevicePixels=false` | مفاهیم DIP و پیکسل فیزیکی WPF |
| `OnDpiChanged` → `button.Update` | `ResizeObserver` + عرض بر حسب CSS px کافی است |
| `FormattedText` / `PixelsPerDip` | مرورگر خودش متن را اندازه می‌گیرد؛ probe دووزنی معادل است |
| `ManipulationStarting/Delta` (لمس) | pointer events مرورگر |
| `FormTabsNavigationTrace` | ابزار شواهد تست بومی |
| `FormTabsChange.SectionRestored`, `.Catalogue` | در وب بی‌معنا |

---

## ۱۲. جمع‌بندی تفاوت‌های باقی‌مانده

**اصلاح‌شده در این دور (۵ مورد):**
1. `DragTarget` — `maximum ≤ 1 → 0` (بود: `offset`)
2. `StepTarget` — `Math.round(width)` (بود: بدون گرد کردن)
3. حافظهٔ **per-section** (بود: سراسری)
4. `track = hostWidth − 12 − 58` (بود: `hostWidth − 58`)
5. اندازه‌گیری عرض با **هر دو وزن فونت** (بود: فقط normal)

**اصلاح‌شده در دور دوم (۴ مورد دیگر):**
6. رنگ متن هاور تب غیرفعال → `Ink` (بود `Muted`)
7. دکمهٔ بستن روی فوکوس → `Opacity .25`
8. ستون ۵px بین متن و دکمهٔ بستن برگشت (Grid 13/5/★/5/15)
9. `HeaderInput` لایهٔ شفاف ۴۸.۵px با `pointerEvents: none` اضافه شد

**اصلاح‌شده در دور سوم — معادل‌های وب برای مفاهیم بومی (۵ مورد):**
10. `WM_MOUSEHWHEEL` → `deltaX` روی رویداد wheel، با همان ضریب `delta/120 × 48`
11. `WM_CANCELMODE` + `LostMouseCapture` → `pointercancel` + `lostpointercapture`
12. `Window.Deactivated` → `visibilitychange` + `window.blur` (EndDrag + StopAnimation)
13. `Host_PreviewKeyDown` Escape → لغو درگ
14. `OnDpiChanged` → `matchMedia('(resolution: N dppx)')` و اندازه‌گیری دوباره
15. `CardPresenter.Height = ActualHeight − CardTop` → ارتفاع صریح از ResizeObserver

**باقی‌مانده و پذیرفته‌شده (۱ مورد):**
1. `aria` به‌جای `AutomationProperties` — نگاشت استاندارد وب است.

**اصلاح‌شده در دور چهارم — دو مورد آخر (۰ مورد غایب):**
16. `HwndSource.AddHook(WindowMessage)` → شنوندهٔ `wheel` در سطح **پنجره** با
    فیلتر مستطیل سرصفحه. قرارداد اصلی «در سطح پنجره شنیدن و خودت فیلتر کن»
    است، نه «روی المان گوش بده». تفاوت عملی وقتی است که نشانگر روی یک تب یا
    روی شیار اسکرول باشد: شنوندهٔ المانی رویداد را از دست می‌دهد.
17. `ManipulationStarting/ManipulationDelta` → ژست pointer لمسی افقی روی کل
    میزبان با `touchAction: pan-y`. آستانهٔ ۸px جهت را تشخیص می‌دهد: عمودی
    رها می‌شود تا صفحه اسکرول شود، افقی `ScrollImmediately(offset − Δx)`.

**غایب: هیچ.** — هر ۲۳ رفتار شناسایی‌شده پیاده شده‌اند.

---

## ۱۳. تست خودکار

`tools/check-tabs-parity.mjs` (در CI اجرا می‌شود):

- ۲۰ ثابت را **از خود فایل C#** می‌خواند و با پورت TypeScript مقایسه می‌کند؛
  اگر درخت .NET نبود، از یک عکس فوری صریح استفاده می‌کند تا هرگز ساکت نشود.
- فرمول `FormTabNeckBounds.Between` را با یک بردار عددی چک می‌کند.
- **۶۱ بردار** برای پنج تابع `FormTabRail` با پیاده‌سازی عددی C# مقایسه می‌شود.
- خروجی: `[tabs] OK — every constant and rail function matches .NET`


---

## ۱۴. تأیید رفتاری معادل‌های بومی

اندازه‌گیری‌شده در Chromium، پنجرهٔ ۶۲۰×۷۶۰ با ۴ تب باز:

```
start            54
deltaX +120      48      ← چرخ افقی، آفست کاهش یافت (سمت درست)
card height      zoneH 624 − cardH 579 = 46  ≈ CardTop 45.5
Escape→drag      48 → 48  (لغو شد، درگ ادامه نیافت)
visibilitychange  بی‌خطا
page errors      []
```

و در دور چهارم، پنجرهٔ ۵۶۰×۷۴۰ با `hasTouch`:

```
overflow 1 · strip w=333.6 · touchAction pan-y
deltaY down   26 → 20   OK (یک قدم)
deltaY up     20 → 26   OK
deltaX        26 → 20   OK (اسکرول افقی فوری)
shift+wheel   20 → 26   OK (۴۸×)
below header  26 → 26   OK (رد شد)
swipe left    26 → 148  OK (کشیدن لمسی روی خودِ تب‌ها)
swipe down    148 → 148 OK (رد شد)
page errors   []
```

---

## ۱۵. دور پنجم — سه نقص هندسی که فقط با اندازه‌گیری پیدا شد

بازبینی اسکرین‌شات ۱۲۸۰×۸۰۰ (DPR 2) روی سرور توسعهٔ ۵۱۷۳ سه نقص داد که
هیچ‌کدام در تست‌های قبلی (که فقط رفتار را می‌سنجیدند) دیده نشده بود.

### ۱۵.۱ رنگ نامعتبر ← قاب‌ها بی‌صدا ناپدید شده بودند

`themes.css` توکن‌ها را **سه‌گانهٔ HSL خام** نگه می‌دارد:

```css
--line-strong: 142.5 10.5% 55.3%;   /* نه یک رنگ کامل */
```

پس `border: 3px solid var(--line-strong)` یک مقدار **نامعتبر** است و مرورگر
طبق قاعدهٔ CSS **کل shorthand** را دور می‌ریزد — نه فقط رنگ را. نتیجه:

```
style="border: 3px solid var(--line-strong)"   ← نوشته شده
computed borderTopWidth: 0px                    ← اعمال نشده
computed borderTopStyle: none
```

قاب ۳px کارت Z0 و قاب `BorderThickness="3,3,3,0"` تب فعال، از ابتدا هیچ‌وقت
رسم نشده بودند. چهار نقطهٔ خطا:

| فایل | خط |
|---|---|
| `form-shell-page.tsx` | قاب کارت Z0 |
| `tab-strip.tsx` | `borderTop` / `borderInlineStart` / `borderInlineEnd` تب فعال |

اصلاح: `hsl(var(--line-strong))`. حالا:

```
borderTopStyle  solid
borderTopWidth  3px
cardTop − headerTop  45.5   ✅ CardTop
tabToCard            3.5    ✅ CardTop − (TabRowTop + TabHeight)
```

### ۱۵.۲ `gap` به‌جای ستون‌های گرید ← برچسب تب کوتاه شده بود

XAML در `FormPageTabButton.xaml` گرید `13 / 5 / ستاره / 5 / 15` دارد؛ این
پنج ستون **بدون gap** چیده می‌شوند. پورت من `gap: 5` داشت، یعنی سه فاصلهٔ
۵px به‌جای دو ستون ۵px — ۵px اضافه که مستقیم از ستون ستاره (متن) کم می‌شد:

```
chrome ثابت من:  3+3 قاب + 11+5 padding + 13 آیکن + 15 کلوز + 3×5 gap = 60
chrome XAML:     3+3 قاب + 11+5 padding + 13 آیکن + 15 کلوز + 2×5 ستون = 55
textIntrinsic = 29.61px   →   فضای موجود 26px   →   «فر…»
```

اصلاح: `gap: 0` و یک `<span width:5>` برای ستون دوم. نتیجه:

```
children: 15 کلوز · 5 · 36 متن · 5 · 13 آیکن
labelW 36 ≥ textIntrinsic 29.61   scrollOverflow: false
```

### ۱۵.۳ ارتفاع خودارجاع کارت

`zoneH` ارتفاع **کل ستون** (سرصفحه + کارت) بود و از همان برای ارتفاع کارت
استفاده می‌شد: `height = zoneH − cardTop`. این حلقهٔ خودارجاع است — هر
رندر کارت را بلندتر می‌کند و ResizeObserver دوباره مقدار تازه می‌دهد.

در WPF این حلقه وجود ندارد چون `CardPresenter` روی یک **Canvas با ارتفاع
قطعی** می‌نشیند؛ `ActualHeight` میزبان از فرزندانش مشتق نمی‌شود. معادل
درست در CSS «باقی‌ماندهٔ ستون» است، نه محاسبهٔ آن:

```css
flex: 1 1 0%;   min-height: 0;
```

این همان چیزی است که flexbox برای این کار دارد. `zoneRef`/`zoneH`/
`ResizeObserver` حذف شدند. اندازه‌گیری: `cardH 618.5`،
`cardBottom 744`، `cardToViewportBottom 56` — پایدار و بدون رشد.

### ۱۵.۴ سرصفحه

`minHeight: 48.5` روی والد سرصفحه به **۴۹** گرد می‌شد (سرصفحه ارتفاع طبیعی
داشت). با `minHeight` مرورگر اجازهٔ گرد کردن به بالا را دارد. اصلاح:

```tsx
className="relative flex-none"
style={{ height: TAB_METRICS.headerHeight }}
```

`minHeight` حذف شد و `flex-none` جلوی رشد را می‌گیرد. اندازه‌گیری:
`headerH 48.5` دقیق.

نکته: `getBoundingClientRect` همان ۴۸.۵ را گزارش می‌کند؛ آن ۴۹ در ابزار
قبلی از `Math.round` می‌آمد، نه از چیدمان. تفاوت اصلی این بود که با
`minHeight` ارتفاع می‌توانست به ۴۹ برسد، ولی با `height` قفل است.

### ۱۵.۵ گیت

`tools/check-tabs-parity.mjs` سه assert جدید گرفت:

```
ok    CardPresenter takes the column remainder (flex:1, no self-reference)
ok    colour tokens wrapped in hsl() (raw HSL triple)
ok    tab grid uses spacer columns, not flex gap
```

assert قبلی (`zoneH - TAB_METRICS.cardTop`) به **امضای یک عبارت** وابسته بود
و همین باعث شده بود باگ خودارجاع را «درست» بشمارد. جایگزینش قرارداد را
می‌سنجد: کارت `flex` باقی‌مانده است، `minHeight:0` دارد، حاشیهٔ منفی درست
است، و هیچ `zoneH` در فایل نیست.

---

## ۱۶. دور ششم — قاب بیرونی «زون تب» که غایب بود

گزارش کاربر: «در نسخهٔ دات‌نت وقتی روی فرم ۱ کلیک می‌کنم یک تب باز می‌شود که با گردن
به یک زون وصل شده و **همهٔ آیتم‌های زیر آن داخل این زون هستند**.»

اندازه‌گیری پورت، همهٔ آیتم‌ها را داخل کارت نشان می‌داد (`insideCard: true`) — پس
مشکل «بیرون بودن آیتم» نبود. مشکل این بود که در پورت من **دو سطح** وجود داشت
(نوار تب + کارت Z0) و در .NET **سه سطح**:

```
XAML · FormWindow.xaml:1011
<Border Grid.Row="1" Grid.Column="1" Margin="10,14,10,12" Padding="6"
        Background="{DynamicResource Cream}"
        BorderBrush="{DynamicResource Line}" BorderThickness="1" CornerRadius="18">
    <tabs:FormTabsHost …>
        …
        <Border x:Name="ZoneCard" Background="Paper"
                BorderBrush="LineStrong" BorderThickness="3" CornerRadius="14">
```

یعنی یک **قاب بیرونی Cream با شعاع ۱۸، قاب ۱px و پدینگ ۶** که هر دو را در بر
می‌گیرد: نوار تب و کارت Z0. بدون آن، تب‌ها روی پس‌زمینهٔ صفحه شناور دیده می‌شدند و
«یک زون» حس نمی‌شد.

پورت پیش از این دور:

```tsx
<div className="relative flex min-h-0 min-w-0 flex-1 flex-col"
     style={{ margin: "14px 10px 12px" }}>   // ← بدون پس‌زمینه، بدون قاب، بدون پدینگ
```

اکنون:

```tsx
<div className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-cream"
     style={{ margin: "14px 10px 12px",
              border: "1px solid hsl(var(--line))",
              borderRadius: 18, padding: 6 }}>
```

اندازه‌گیری پس از اصلاح (۱۲۸۰×۸۰۰، DPR ۲):

```
outer   x20 y80 w1026 h664   r18 · p6 · border 1
strip   x27 y87  w1012 h48.5      = outer + 1 + 6
card    x27 y132.5 w1012 h604.5
فاصلهٔ کارت تا قاب:  gapRight 7 · gapBottom 7 · gapLeft 7   (۱ قاب + ۶ پدینگ)
فاصلهٔ بالا:         52.5 = ۱ + ۶ + ۴۸.۵ (نوار تب)
stripInOuter / cardInOuter / tabInOuter = true
pageErrors []
```

نوار قواعد (`y705…734`) هم داخل کارت ماند (`insideCard: true`) و نوار وضعیت
(`y756`) بیرون — که با `Grid.Row="2"` در XAML مطابق است.

گیت یک assert گرفت:

```
ok    outer tab-zone frame (r18, p6, Cream, 1px Line)
```

---

## ۱۷. دور هفتم — گردن رسم می‌شد ولی وصل نبود

گزارش: «تب توسط گردن به زون متصل نیست در حالی که در دات‌نت هست.»

اندازه‌گیری اولیه گفت هندسه بی‌عیب است — و همین گمراه‌کننده بود:

```
tabBottom_surface   42     = TabRowTop 18 + TabHeight 24     ✓
cardTop_surface     45.5   = CardTop                          ✓
neckTop_surface     42     = پایین تب                         ✓
neckH               6.5    = cardTop + border − tabBottom     ✓
neckBottom_surface  48.5   = پایین قاب کارت                   ✓
pageErrors          []
```

هر عدد درست بود و گردن هنوز دیده نمی‌شد. سه نقص جدا پشت هم بودند.

### ۱۷.۱ گرادیان فیلت نامعتبر بود — کل رشته دور ریخته می‌شد

```tsx
<Neck neck={frame.neck} fill="hsl(var(--mint))" line="var(--line-strong)" />
```

`themes.css` توکن‌ها را سه‌گانهٔ HSL خام نگه می‌دارد (`83.3 18.2% 61.2%`)، پس
`var(--line-strong)` یک رنگ نیست. وقتی داخل `radial-gradient` بنشیند، **کل
گرادیان نامعتبر** می‌شود و مرورگر آن را کامل دور می‌ریزد:

```
getComputedStyle(fillet).backgroundImage  →  "none"
```

یعنی هر دو فیلت بی‌رنگ بودند، و گردن به یک مستطیل هم‌رنگ کارت تحلیل می‌رفت —
چیزی که به چشم «وصل نیست» می‌آید. این **دومین بار** بود که همان تله رخ می‌داد؛
بار اول روی `border` بود (بند ۱۵.۱).

### ۱۷.۲ سرصفحه زیر کارت رنگ می‌شد

گردن `zIndex: 5` دارد، ولی نوهٔ ردیف سرصفحه است و آن ردیف `z-index: auto` بود.
کارت خواهرِ همان ردیف است با `zIndex: 4`. در یک stacking context عناصرِ یک
والدِ `auto` در لایهٔ ۰ رنگ می‌شوند، پس کارتِ `z:4` روی گردن می‌آمد و خطِ افقی
بالای کارت رویش کشیده می‌شد.

XAML این را ندارد چون `Neck` **خواهر مستقیم** `CardPresenter` روی همان Canvas
است (`Panel.ZIndex="5"`) و هیچ والدِ بی‌لایه‌ای وسط نیست:

```xml
<ContentPresenter x:Name="CardPresenter" Canvas.Top="45.5" Panel.ZIndex="4" />
<tabs:FormTabNeck x:Name="Neck" Panel.ZIndex="5" Visibility="Collapsed" />
```

اصلاح: ردیف سرصفحه `zIndex: TAB_METRICS.neckLayer` گرفت.

### ۱۷.۳ بیرونِ کمان با mint پر می‌شد

آخرین توقف گرادیان `fill` بود. بیرونِ دایره باید **شفاف** باشد تا قاب Cream
پشتش دیده شود؛ پر کردنش با mint یک بریدگی روشن روی گوشهٔ فیلت می‌گذاشت.

اما `transparent` در CSS شفافِ **سیاه** است و درون‌یابی به آن روی کمان هالهٔ
خاکستری می‌سازد. راه درست، همان رنگ خط با آلفای صفر است تا محو شدن در فضای
رنگی خودش رخ دهد:

```ts
background: `radial-gradient(circle at ${origin},
  ${fill} 0,
  ${fill} ${r - b}px,
  ${line} ${r - b}px,      // حلقهٔ خط
  ${line} ${r}px,
  ${line} 0 ${r}px)`       // ← line با آلفا صفر، نه transparent
```

### ۱۷.۴ گیت

چهار assert جدید، و هر کدام با یک تست منفی تأیید شد (خراب کردن عمدی → FAIL):

```
ok    neck line passed as hsl(...), not a raw token
ok    no raw colour token inside the fillet gradient
ok    fillet outer stop uses line at alpha 0 (no notch, no haze)
ok    header row lifted to neckLayer, above the card
```

```
NEGATIVE 1  line="var(--line-strong)"   → FAIL  neck line passed as hsl(...)
NEGATIVE 2  ${fill} 0 ${r}px            → FAIL  fillet outer stop uses line at alpha 0
restored                                → OK — 46 asserts green
```

اندازه‌گیری نهایی (۱۲۸۰×۸۰۰، DPR ۲، سه تب):

```
headerZ / cardZ        5 / 4
fillsGradient          2 / 2
neckBottom − cardBorderBottom   0      ← بدون فاصله
pageErrors / reqFailed  [] / []
```

---

## ۱۸. دور هشتم — سپر ضربهٔ گردن

مقایسهٔ بند‌به‌بند گردن با `FormTabNeck.cs` شش بند منطبق و یک بند معکوس داد.

### ۱۸.۱ شش بند منطبق

| بند | .NET | پورت | |
|---|---|---|---|
| هندسه | `Math.Max(2, cardTop + border − tabBottom)` | همان، بدون گرد کردن | ✓ |
| بدنه | `Rect(Radius, 0, BodyWidth, Radius)` با `Mint` | `left: r, w: bodyWidth, bg: fill` | ✓ |
| فیلت — پر | `Exclude(square, circle(r))` → `Fill` | `fill 0 … fill (r−b)` | ✓ |
| فیلت — حلقه | `Exclude(circle(r), circle(r−3))` → `Line` | `line (r−b) … line r` | ✓ |
| شعاع داخلی | `Math.Max(0, Radius − Border)` | `r − b` | ✓ |
| شرط رسم | `active && localLeft+w > 0 && localLeft < viewport` | همان | ✓ |
| کلیپ | فقط `button.Clip`، هرگز `Neck` | `clipPath` روی تب، `none` روی گردن | ✓ |

اندازه‌گیری زنده: `left 856.5 · top 42 · w 103 · h 6.5 · bottom 48.5`، فیلت چپ
در `0` و راست در `96.5` — همه منطبق با `Radius = Height`، `Left = BodyLeft − Radius`،
`BottomWidth = Width + 2·Radius`.

نکته: در تحلیل اولم گمان کردم ربع دایره ۱۸۰ درجه اشتباه است. غلط بود. با
مختصات دقیق: مرکز روی گوشهٔ **بالا-چپ** مربع فیلت است، پس `Exclude(square, circle)`
گوشهٔ **پایین-راست** را نگه می‌دارد — و CSS من دقیقاً همان را با
`circle at 100% 100%` می‌سازد.

### ۱۸.۲ بند معکوس — سپر ضربه

```csharp
protected override HitTestResult? HitTestCore(PointHitTestParameters p) =>
    new Rect(RenderSize).Contains(p.HitPoint) ? new PointTestResult(this, p.HitPoint) : null;

protected override void OnMouseDown(MouseButtonEventArgs e) { base.OnMouseDown(e); e.Handled = true; }
protected override void OnMouseUp(MouseButtonEventArgs e)   { base.OnMouseUp(e);   e.Handled = true; }
protected override void OnTouchDown(TouchEventArgs e)       { base.OnTouchDown(e); e.Handled = true; }
protected override void OnTouchUp(TouchEventArgs e)         { base.OnTouchUp(e);   e.Handled = true; }
```

خودِ کامنت .NET قرارداد را می‌گوید: *«Its actual rectangle, **including
transparent fillet corners**, is a hit shield»* — کل مستطیل، شامل گوشه‌های
شفاف، ضربه را می‌بلعد.

پورت من `pointerEvents: "none"` داشت: عمداً برعکس، یعنی معادلِ `HitTestCore`
که همیشه `null` برمی‌گرداند.

اصلاح: شنونده روی ریشهٔ گردن، چون رویداد از فرزندان حباب می‌کند بالا و همان‌جا
متوقف می‌شود — معادل یک شنونده برای چهار `e.Handled`:

```tsx
const swallow = (e: { stopPropagation: () => void }) => e.stopPropagation();

<div aria-hidden="true"
     onMouseDown={swallow} onMouseUp={swallow}
     onTouchStart={swallow} onTouchEnd={swallow}
     style={{ …, pointerEvents: "auto", cursor: "default" }}>
```

اندازه‌گیری پس از اصلاح:

```
pointerEvents          auto
elementFromPoint(bodyCentre)    NECK
elementFromPoint(filletCorner)  NECK     ← گوشهٔ شفاف هم می‌گیرد
elementFromPoint(outside)       div      ← بیرون گردن نافذ
click on neck → active tab      تغییر نکرد
click on another tab            کار می‌کند
shift+wheel on neck             167 → 195
wheel افقی on neck              195 → 167
pageErrors                      []
```

### ۱۸.۳ آنچه رگرسیون نبود

تست اولم چرخ روی گردن را «بی‌حرکت» نشان داد و شک کردم سپر آن را شکسته.
با برگرداندن موقت گردن به `pointerEvents: "none"` همان نتیجه آمد — پس رفتار
قبلی هم همین بود و تست ناقص بود: `WheelEvent` بدون `shiftKey` به
`step()` می‌افتد که برای جابه‌جایی به یک فریم انیمیشن نیاز دارد. با
`shiftKey` (مسیر اسکرول فوری) و `deltaX` نتیجه درست بود.

### ۱۸.۴ گیت

```
ok    neck is a hit shield (4 events swallowed)
ok    neck root is not pointer-transparent
```

هر دو با تست منفی تأیید شدند:

```
NEGATIVE A  حذف onTouchEnd       → FAIL  neck is a hit shield (4 events swallowed)
NEGATIVE B  pointerEvents:none   → FAIL  neck root is not pointer-transparent
restored                         → OK — 48 asserts green
```

---

## ۱۹. دور نهم — جهت فیلت برعکس بود

مقایسهٔ `net.PNG` و `pc.PNG` (که کاربر اضافه کرد) یک تفاوت واقعی نشان داد —
و آن تفاوت دقیقاً همان چیزی بود که کاربر با چشم دیده بود:
«گردنی که تو ساختی بجای گرد بودن گوشه دار است، دو تا گوشه نیز به سمت بیرون
است در حالی که باید به سمت داخل باشد.»

### ۱۹.۱ چه اتفاقی افتاده بود

`FormTabNeck.DrawFillet`:

```csharp
var square = new RectangleGeometry(new Rect(x, 0, Radius, Radius));
var center = new Point(right ? x + Radius : x, 0);   // <-- y = 0، گوشهٔ بالا
var outer  = new EllipseGeometry(center, Radius, Radius);
var inner  = new EllipseGeometry(center, Radius - Border, Radius - Border);
dc.DrawGeometry(Fill, null, Exclude(square, outer));   // پر
dc.DrawGeometry(Line, null, Exclude(outer, inner));    // حلقه
```

یعنی در دستگاه مختصات مربع `r×r`:

| فاصله از گوشهٔ **بالا** | چه چیزی |
|---|---|
| `d < r−b` = ۳٫۵ | **هیچ چیز** — گوشهٔ بالا-چپ بریده |
| `r−b … r` | حلقهٔ خط |
| `d >= r` | **پر** — گُوهِ پایین-راست که به کارت می‌چسبد |

پس قوس به سمت پایین-راست خم می‌شود و بریدگی رو به **داخل** است.

پورت من مرکز را روی گوشهٔ **پایین** گذاشته بود (`circle at 100% 100%`) —
بریدگی رو به بیرون شد و گوشه به سمت خارج قلنبه زد. **برعکس.**

### ۱۹.۲ دو عیب، نه یکی

**الف) جهت مبدأ.** `100% 100%` → `0% 0%` (چپ) و `0% 100%` → `100% 0%` (راست).

**ب) توقف آلفا-صفر با یک `0` چسبیده نوشته شده بود** — `${line}0`. در نتیجه:

```
hsl(var(--line-strong))0 0
```

یک نشانگر **نامعتبر** است و مرورگر کل آن توقف را دور می‌ریزد. اثرش این بود
که سوراخ شفاف ۱ CSS px می‌شد، نه `r−b` = ۳٫۵.

این همان تله‌ای است که در §۱۷.۱ ثبت کرده بودم («رنگ‌های خام بدون `hsl()` کل
اعلان را باطل می‌کنند») — این بار شکل دومش: چسباندن `0` به `)`.

اصلاح: یک متغیر صریح

```ts
const lineZero = line.includes("/")
  ? line.replace(/\s*\/\s*[^)]*/, " / 0")
  : line.replace(/\)\s*$/, " / 0)");
```

و توقف‌ها بازنویسی شدند تا ترتیب .NET را دنبال کنند:

```
$ {lineZero} 0           ← d < r−b: هیچ چیز
$ {lineZero} ${r − b}px
$ {line}     ${r − b}px  ← حلقه
$ {line}     ${r}px
$ {fill}     ${r}px      ← d >= r: پر
```

### ۱۹.۳ آزمون متعارف

ریاضیات `DrawFillet` را به جدول تبدیل کردم و از پیکسل‌های عکس واقعی پرسیدم
(`deviceScaleFactor=4`):

```
       0.4      1.2      2.4      3.0      4.5      5.6      6.2
0.4  transp   transp   transp     —        —        —        —
1.2  transp   transp   transp     —        —        —        —
2.4  transp   transp     —        —        —        —        —
3.0    —        —        —      LINE      —        —        —
4.5    —        —        —        —      FILL     FILL     FILL
5.6    —        —        —        —      FILL     FILL     FILL
6.2    —        —        —        —      FILL     FILL     FILL

29 / 29 match
```

نقاطی که در فاصلهٔ < ۰٫۵۵ از مرز `r−b` یا `r` افتادند کنار گذاشته شدند،
چون در آن‌ها نمونه‌گیریِ پیکسلی معنی ندارد. با آن‌ها ۱۹/۲۵ بود و **هر شش
اختلاف دقیقاً روی مرز** — یعنی خطای گرد کردن، نه منطق.

### ۱۹.۴ گیت

```
ok    fillet origin is the TOP corner (notch faces inward)
ok    inner stop is explicit alpha-0, not a glued zero
ok    stops run transparent -> line -> fill outward
ok    fillet: alpha-0 inside r−b, fill beyond r
```

چهار assert، هر یک با تست منفی:

| دستکاری | گرفته شد؟ |
|---|---|
| مبدأ به `100% 100%` برگردد | ✓ |
| `${line}0` به‌جای `lineZero` | ✓ |
| ترتیب توقف‌ها برعکس | ✓ (دو assert) |

نکتهٔ اجرایی: assertِ جهت در اولین تلاش **به کامنت گیر کرد** — توضیحِ باگ
خودش `100% 100%` را ذکر می‌کند. حالا قبل از تطبیق، کامنت‌ها حذف می‌شوند.

### ۱۹.۵ دو چیزی که در مقایسه اشتباه خواندم

**«پلهٔ ۹۰ درجه در وب»** — `pc.PNG` با `deviceScaleFactor` پایین گرفته شده،
پس کل گردن در ۸ ردیف فشرده شده و قوس شبیه پله دیده می‌شود. در ۴× قوس نرم است.

**«شعاع گوشهٔ بالای تب فرق دارد»** — هر دو ۸ ردیف؛ تفاوت ظاهری فقط
ضدلبگی است.

درس: دو اسکرین‌شات با دو مقیاس رندر را نمی‌توان پیکسل‌به‌پیکسل مقایسه کرد.
اسکرین‌شات کاربر **شاهد** بود؛ مرجع، عکس خودِ المان در ۴× بود.

---

## ۲۰. دور دهم — جعبهٔ تب به درون گردن سرریز می‌کرد

بازخورد: «گردن قشنگ به تب و زون نچسبیده.»

این بار عیب **در گردن نبود، در تب بود.**

### ۲۰.۱ مرجع

`FormPageTabButton.xaml`:

```xml
<Border x:Name="Face"
        BorderBrush="{TemplateBinding BorderBrush}"
        BorderThickness="3,3,3,0"
        CornerRadius="9,9,0,0" />
```

سه چیز که همه با هم یک معنا دارند:

| صفت | معنا |
|---|---|
| `BorderThickness="3,3,3,0"` | **بدون** خط پایین |
| `CornerRadius="9,9,0,0"` | گوشهٔ پایین **تیز** |
| ارتفاع تب = `TabHeight` ۲۴ | لبهٔ پایین دقیقاً روی `neck.Top` |

یعنی تب یک سرریزِ صفر دارد: پایینش همان‌جاست که گردن شروع می‌شود.

### ۲۰.۲ آنچه من کرده بودم

```tsx
borderBottom: active ? `${M.border}px solid hsl(var(--mint))` : "none",
marginBottom: active ? -M.border : 0
```

این یک ترفند بود: خط پایین تب را با مینت می‌کشم تا پنهان شود، و بعد جعبه را
۳px بالا می‌کشم تا روی خط کارت بنشیند.

ولی اثر جانبی‌اش این بود که **جعبهٔ تب ۳px به درون جعبهٔ گردن می‌رفت** و آن
۳px را از پس‌زمینهٔ صفحه می‌پوشاند — دقیقاً همان نواری که گردن باید پر کند.
در گوشه‌ها هم `border-radius` آن نوار مینت را می‌بُرید و یک عدسی سفید می‌ماند.

### ۲۰.۳ اصلاح

```tsx
borderBottom: "none",
marginBottom: 0
```

گردن خودش خط را می‌کشد؛ تب نه خط پایین لازم دارد نه سرریز. حالا لبهٔ پایین تب
و لبهٔ بالای گردن **یکی** هستند.

### ۲۰.۴ یک مسیر انحرافی که باید ثبت شود

اول حدس زدم گردن باید `border` بالا بیاید (`top: -b`, `height: r + b`) تا
شکاف را بپوشاند. این را ساختم و با A/B سنجیدم:

```
  بدون overshoot : عدسی سفید بزرگ‌تر زیر قوس
  با overshoot   : عدسی بسته شد، ولی گوشهٔ پایینِ تب گرد شد و خط دوبل شد
```

هیچ‌کدام درست نبود، چون هر دو علت را در گردن می‌جستند. **.NET گردن را
بالا نمی‌برد؛ تب را پایین نمی‌آورد.** لبه‌ها را دقیقاً روی هم می‌گذارد.
پس overshoot برگردانده شد و اصلاح در تب انجام شد.

درس: وقتی دو شکل باید به هم بچسبند، جستنِ راه‌حل در یکی از آن دو، بدون
بررسی اینکه آیا آن یکی **بیش از اندازه** بزرگ است، وقت تلف کردن است.

### ۲۰.۵ گیت

```
ok    tab does not overflow into the neck (no negative margin)
ok    tab has no bottom border (BorderThickness 3,3,3,0)
ok    tab bottom corners are square (CornerRadius 9,9,0,0)
```

هر سه با تست منفی:

| دستکاری | گرفته شد؟ |
|---|---|
| `marginBottom: -3` برگردد | ✓ |
| `borderBottom: mint` برگردد | ✓ |
| `borderRadius` کامل شود | ✓ |

---

## ۲۱. دور یازدهم — گرادیان بیرون از مربع خودش پاشیده می‌شد

بازخورد: «اگه خیلی با دقت بالا نگاه کنی، به نقاط اتصال می‌بینی خوب نچسبیده —
در نقطه‌ای که گردن به زون چسبیده گردن یکم بالاتره، و در نقطه‌ای که گردن به تب
چسبیده گردن یک گوشه‌هاش با گوشهٔ تب نچسبیده.»

این بار اندازه‌گیری در `deviceScaleFactor=8` انجام شد، نه چشمی.

### ۲۱.۱ اندازه‌گیری

```
قوس چپ، چپ‌ترین پیکسلِ مرزی در هر ردیف (مبدأ کلیپ x=881):

  CSS-y   leftmost CSS-x     neck.left = 883.5
  132.00      885.75
  132.50      884.00
  133.00      881.00         <-- ۲٫۵px بیرون از جعبهٔ گردن
  134.00      881.00         <-- همان‌جا
  135.00      881.00         <-- همان‌جا
```

قوس ۲٫۵ پیکسل **بیرون از `neck.left`** رنگ می‌ریخت. در پایین هم تا `y=136`
مینت بود در حالی که گردن فقط تا `135.5` است.

### ۲۱.۲ علت

`radial-gradient` یک **رنگ‌آمیزی** است، نه یک **شکل**. داخل جعبهٔ `r×r` با
`circle at 0% 0%` و شعاع `r = 6.5`:

```
فاصلهٔ گوشهٔ مقابل تا مرکز = 6.5·√2 = 9.19
```

`9.19 > 6.5`، پس رنگ `fill` در آن ناحیه هم کشیده می‌شود. مرورگر گرادیان را به
جعبهٔ خودش محدود **نمی‌کند**.

در `FormTabNeck.cs` این محدودیت **صریح** است:

```csharp
dc.PushClip(square);                       // <-- فقط مربع r×r
dc.DrawGeometry(Fill, null, Exclude(square, outer));
dc.DrawGeometry(Line, null, Exclude(outer, inner));
dc.Pop();
```

بیرون از مربع هیچ‌چیز رسم نمی‌شود. گرادیان من بدون کلیپ بود، پس هم به چپ
سرریز می‌کرد (گوشه با گوشهٔ تب جفت نمی‌شد) و هم به پایین (گردن «یکم بالاتر»
دیده می‌شد). **هر دو شکایتی که کاربر کرد، یک علت داشت.**

### ۲۱.۳ اصلاح

```tsx
clipPath: "inset(0)"
```

روی همان `span` فیلت. جعبهٔ حاشیهٔ آن دقیقاً همان مربع `r×r` است، پس
`inset(0)` همان `PushClip(square)` است.

### ۲۱.۴ یک معیار غلط که باید ثبت شود

اولین اندازه‌گیری‌ام «چپ‌ترین پیکسل مرزی» را می‌گرفت و بعد از افزودن کلیپ
همان `x=881` را نشان داد. گمان کردم کلیپ کار نکرده.

اشتباه بود: آن `#a0ae8a` در `y=133..135` **خط کارت** بود که از پشت گردن
می‌گذرد و در `x=881` (بیرون از گردن) دیده می‌شود. معیار درست، فقط
ستون‌های **داخل** جعبهٔ گردن است.

این را با مقایسهٔ دو نقطه سنجیدم:

```
دور از گردن (x=4..24 در net.PNG)   زیر گردن (x=70..90)
y=38  #a0ae8a  خط کارت           y=38  #f0f2ea  مینت
y=39  #a0ae8a  خط کارت           y=39  #f0f2ea  مینت
y=40  #a0ae8a  خط کارت           y=40  #f0f2ea  مینت
```

.NET هم خط را زیر گردن می‌پوشاند — پس پوشاندنِ خط درست است، و تفاوت واقعی
فقط همان سرریز بود.

### ۲۱.۵ گیت

```
ok    fillet is clipped to its r x r square (PushClip)
```

با تست منفی: برداشتن `clipPath` آن را می‌شکند.

## ۲۲. فیلت گردن — گرادیان کنار گذاشته شد، قوس واقعی از Canvas

### ۲۲.۱ چه چیزی در `.5` غلط بود

`.5` فیلت را با `radial-gradient` می‌کشید و برای مهار سرریز، `clipPath: "inset(0)"`
را اضافه کرد. کاربر گفت «درست نشد بدتر هم شد».

ریشه عمیق‌تر از کلیپ بود: **`radial-gradient` یک دایرهٔ واقعی نمی‌سازد.**
سه واریانت را در یک `div` ایزوله (بدون هیچ CSS دیگر) سنجیدم و هر سه دقیقاً
یک نتیجه دادند:

| واریانت | پیش‌بینی ریاضی در ردیف وسط | اندازه‌گیری |
|---|---|---|
| `circle at 0% 0%` (فعلی) | `1.21` | **`1.93`** |
| `circle 6.5px at 0% 0%` | `1.21` | **`1.93`** |
| توقف درصدی | `1.21` | **`1.93`** |

یعنی *هر* گرادیان، مستقل از نحو، قوس را با ضریب ~۱٫۶ پهن‌تر می‌کشد.
`mask` با دو گرادیان هم همین را داد. `clip-path: path()` با کمان هم
مسیرها را آن‌طور که انتظار داشتم تفسیر نکرد. **هیچ‌کدام برای این کار
مناسب نیستند.**

### ۲۲.۲ راه‌حل: همان کاری که WPF می‌کند

`FormTabNeck.DrawFillet` دو شکل می‌کشد، هر دو کلیپ‌شده در مربع `r×r`:

```
Fill = Exclude(square, disc(r))         → گُوهِ بیرونِ دایرهٔ r
Line = Exclude(disc(r), disc(r−b))      → حلقهٔ [r−b, r)
```

HTML Canvas دقیقاً همین امکانات را دارد: `ctx.arc` یک دایرهٔ حقیقی است و
`fill("evenodd")` عملگر `Exclude` است. پس دو بوم روی هم می‌گذاریم:

```ts
// حلقه: دو کمان **هم‌مرکز** با evenodd
ctx.beginPath();
ctx.arc(cx, 0, r, 0, Math.PI * 2);
ctx.arc(cx, 0, r - b, 0, Math.PI * 2);
ctx.fill("evenodd");
```

اعتبارسنجی در برابر ریاضیات: لبهٔ بیرونی حلقه باید از `disc(r)` پیروی کند.
اندازه‌گیری‌شده `6.81 / 6.56 / 5.94 / 4.46` در برابر پیش‌بینی
`6.49 / 6.17 / 5.46 / 3.45` — اختلاف ثابت ~۰٫۳ تا ۱ که همان نصف ضخامت خط
است (خط روی کمان می‌نشیند، نه داخلش) به‌علاوهٔ ضدلبگی زیرپیکسلی.

### ۲۲.۳ دو تله که باید ثبت شوند

**(الف) `ref` کافی نیست.** با `ref={(el) => paint(el)}` بوم خالی می‌ماند یا
پاک می‌شود، چون رفرش React بعد از رنگ‌آمیزی دوباره اجرا می‌شود و بیت‌مپ
پاک می‌شود. باید `useLayoutEffect` باشد.

**(ب) `ctx.fillStyle` متغیر CSS را پارس نمی‌کند.** رنگ‌ها در این پروژه
`hsl(var(--line-strong))` هستند. Canvas این را **نامعتبر** می‌داند، نادیده
می‌گیرد، و از رنگ قبلی (مشکی) استفاده می‌کند. نتیجه: فیلت کاملاً سیاه.
باید توکن را پیش از دادن به `fillStyle` با `getPropertyValue` حل کرد:

```ts
raw.replace(/var\((--[\w-]+)\)/g, (_, n) =>
  getComputedStyle(el).getPropertyValue(n).trim() || m);
```

### ۲۲.۴ درس روش‌شناسی

سه دور (`.3`، `.4`، `.5`) صرف «اندازه‌گیری یک سرریز، وصله، عکس‌گرفتن،
ارائه‌دادن» شد و هر سه رد شد. آن‌چه جواب داد این بود:

1. یک **مرجع از کد** بساز (نه از اسکرین‌شات) — `/tmp/ref.py` رَستِری از
   `OnRender` با ۸× و ۱۶ زیرنمونه.
2. خروجی واقعی را با همان مرجع پیکسل‌به‌پیکسل کن.
3. تنها وقتی که اختلاف «کیفی» بود (پله در برابر قوس نرم)، علت را در
   **پریمیتیو** بجوی، نه در پارامترها.

`net.PNG` هم برای همیشه از این کار کنار گذاشته شد: اسکرین‌شات **مقیاس‌شده**
است (گردنش ۳px است در حالی که در برنامه ۶٫۵ است) و هر مقایسهٔ ۱:۱ با آن
بی‌اعتبار است.

## ۲۳. گروه ۱ واحد ۱ به ۲۰ فرم رسید (برای تست بارگذاری)

به درخواست کاربر، گروه ۱ واحد ۱ از ۲ فرم به **۲۰** رسید. `BGT-AGR-01` و
`BGT-AGR-02` اصل‌اند و `BGT-AGR-03…20` **کپی برابر** همان `BGT-AGR-01`
هستند — نه فقط در ظاهر، بلکه در همهٔ ۱۱ فیلد، ۳ قاعده، گردش و ستون‌های گرید.

### ۲۳.۱ ساختار

`UNIT_CODES["بودجه و اعتبارات"]` حالا ۲۲ کد دارد: ۲۰ کد گروه ۱ و ۲ کد
گروه ۲. `buildForm` تعداد هر گروه را از `perGroup()` می‌گیرد و آفست را
جمع می‌زند، پس «گروه ۲» بعد از ۲۰ کد گروه ۱ شروع می‌شود و نه در اندیس ۲.

شمارش‌ها (`sectionFormCount`، `count` در `FORM_SECTIONS` و `UNITS`) از
خود فهرست مشتق می‌شوند، نه عدد ثابت — وگرنه با تغییر تعداد، سایدبار عدد
کهنه نشان می‌داد.

### ۲۳.۲ دو باگ که این تغییر لو داد

**(الف) `Cannot access 'FORMS' before initialization`.** نسخهٔ اول
`sectionFormCount` را از `formsOfSection()` می‌گرفت، ولی `buildForm` در
حال ساختن خودِ `FORMS` است. شمارش باید از `SEEDS` بیاید.

**(ب) در حالت مهمان، کلیک روی سایدبار به `/login` می‌انداخت.** سایدبار
با `navigate(`/forms/${code}`)` می‌رفت و `?guest=1` را حمل نمی‌کرد. حالا
هم سایدبار (سوییچ واحد و لینک فرم‌ها) پرچم را نگه می‌دارد و هم `AppShell`
آن را یک بار می‌بیند و در یک `useRef` به‌خاطر می‌سپارد، تا هر ناوبری بعدی
که پرچم را ندارد هم مهمان بماند.

### ۲۳.۳ گیت ستون‌ها

`check-grid-columns.py` درست شکست: کپی‌ها در `FormCatalog.cs` نیستند.
حالا `COPY_OF_ORIGINAL` هر کپی را با اصلش مقایسه می‌کند، نه با مبدأ .NET،
تا اگر کسی ستون یک کپی را عوض کند گیت بگیرد.

### ۲۳.۴ تست Rust که جا افتاد و گیتِ تازه‌اش

`cargo test` روی ویندوز شکست:

```
tests::catalog_is_reachable_from_the_core_crate
  left: 26   right: 8
```

علت: عددِ اندازهٔ کاتالوگ در **دو** فایل سخت‌کد شده بود —
`core/src/catalog.rs` و `core/src/lib.rs`. اولی را به‌روز کردم، دومی از
چشمم افتاد. این کلاسِ باگ هر بار که تعداد فرم‌ها عوض شود برمی‌گردد، پس
به‌جای وصله‌ی موردی، منبع حقیقت یکی شد:

```rust
// core/src/catalog.rs — تنها جای مجاز برای این عدد
pub const EXPECTED_FORMS: usize = 26;

// core/src/lib.rs — دیگر عدد ندارد
assert_eq!(catalog::FORMS.len(), catalog::EXPECTED_FORMS);
```

و `tools/check-form-count.py` (در CI) هر `FORMS.len()` را که با عدد خام
سنجیده شود رد می‌کند. با خرابی عمدی آزمودم: عدد را برگرداندم، گیت گرفت.

درس: وقتی عددی در دو جا تکرار می‌شود، تست موفق در یک جا هیچ چیز را ثابت
نمی‌کند. اول باید تکرار را حذف کرد.

## ۲۴. کلیک روی تب نیمه‌پنهان آن را کامل نمی‌کرد

کاربر: «فرض کن نصف یک تب که انتخاب نشده از سمت راست دیده نمی‌شود… در دات‌نت
وقتی روی این تب کلیک می‌کنم تب جابه‌جا می‌شود و کل تب دیده می‌شود، ولی در
نسخهٔ تو همچنان نصف تب مخفی می‌ماند.»

### ۲۴.۱ سه باگ جدا پشت یک علامت

**الف) `prepareUserSelection` هرگز صدا زده نمی‌شد.** تابع و کل منطقِ
«کمترین حرکت» در `reflow` نوشته شده بود، ولی هیچ‌کس آن را فراخوانی
نمی‌کرد. `onSelect` مستقیم به والد می‌رفت. رفع: یک `selectTab` که اول
`viewport.prepareUserSelection(code)` را می‌زند بعد `onSelect` را.

**ب) تب نیمه‌پنهان کلیک‌پذیر نبود.** `clipPath` روی خودِ تب فقط
**نقاشی** را می‌بُرد، نه ناحیهٔ برخورد را. نتیجه: نیمهٔ پنهان هم کلیک
می‌گرفت و نیمهٔ دیده‌شده هم زیر لایه‌های همسایه گم می‌شد. با
`elementFromPoint` اثبات شد — کلیک به `#form-tab-strip` می‌خورد نه به تب.
رفع: یک **ناحیهٔ دید** با `clip-path: inset(0 28px 0 28px)` دور تب‌ها،
که هم نقاشی و هم برخورد را می‌بُرد.

**ج) `viewportInset` دوبار اضافه می‌شد.** `frame.tabs[].left` از پیش شامل
`M.viewportInset` است (`left = M.viewportInset + localLeft` در `reflow`).
نسخهٔ اول ناحیهٔ دید هم `left: M.viewportInset` گذاشت، پس هر تب ۲۸px به
راست افتاد و از لبه زد. تشخیص از تفاضل `frame.left=776` با `DOM.left=804`
به دست آمد — دقیقاً ۲۸.

### ۲۴.۲ درس

علامتِ واحد («تب جابه‌جا نمی‌شود»)، سه علتِ مستقل داشت. اگر فقط اولی را
درست می‌کردم، تستِ دستی من هم PASS می‌شد (چون تب را انتخاب می‌کرد) و
باگ‌های ب و ج سر جایشان می‌ماندند. چیزی که واقعاً کار را جلو برد،
اندازه‌گیری `elementFromPoint` در نقطهٔ کلیک و مقایسهٔ `frame` با `DOM`
بود — نه تصویر.

### ۲۴.۳ اعتبارسنجی

سه عرض (۱۴۴۰/۱۱۸۰/۱۰۲۴)، ۲۰ تب، چهار قید: تب فعال همیشه کامل داخل ·
کلیک روی تب نیمه‌دیده آن را کامل می‌کند · هیچ تبی از لبه بیرون نمی‌زند ·
فلش کیبورد همان قید را نگه می‌دارد. **۸/۸**.

چهار گیت تازه در `check-tabs-parity.mjs`، هر چهار با خرابی عمدی آزموده شدند.

## ۲۵. دکمهٔ کوچک‌کردن هیچ کاری نمی‌کرد

کاربر: «وقتی من دکمهٔ مینی‌مایز را می‌زنم مینی‌مایز نمی‌گردد.»

### ۲۵.۱ علت

مرجع، `FormWindow.xaml.cs`:

```csharp
// ---------------------------------------------- کنترل پنجره (سه آیکن)
private void OnMinimize(object sender, RoutedEventArgs e) => WindowState = WindowState.Minimized;
private void OnMaximize(object sender, RoutedEventArgs e) => ToggleMaximize();
private void OnClose(object sender, RoutedEventArgs e)    => Close();
```

سه آیکن، هر سه روی **پنجره**. در نسخهٔ وب، دومی و سومی درست به
`windowAction()` وصل بودند، ولی اولی به `toggleFormMin` — یک بولین
zustand به نام `formMinimized` با کامنت «همان `.form-shell.is-min` نسخهٔ
اصلی». آن کلاس در .NET **وجود خارجی ندارد**؛ `grep` روی کل درخت
`extracted/ai` تنها دو نتیجه داد و هر دو `WindowState.Minimized` بودند.
پس `formMinimized` هیچ‌وقت توسط هیچ کامپوننتی خوانده نمی‌شد: دکمه یک
بولین را برمی‌گرداند و هیچ اتفاقی نمی‌افتاد.

### ۲۵.۲ رفع

`onClick={() => void windowAction("minimize")}` — همان مسیری که دو دکمهٔ
دیگر می‌روند. مجوزهای Tauri از قبل درست بودند (`allow-minimize`،
`allow-toggle-maximize`، `allow-close`)، پس فقط کد اشتباه بود.

`formMinimized` و `toggleFormMin` هم از استور **حذف** شدند. اگر می‌ماندند،
دوباره کسی به آن‌ها وصل می‌شد و همان باگ برمی‌گشت.

### ۲۵.۳ گیت

`tools/check-window-controls.py` چهار چیز را می‌سنجد: هر سه کنش در
`windowAction` به API واقعی برسند، هر سه دکمه به `windowAction` وصل باشند،
هیچ دکمه‌ای به `formMinimized` وصل نباشد و مجوزهای Tauri کامل باشند.
با برگرداندن `onClick={toggleMin}` آزمودم — گرفت.

نکتهٔ روشی: این باگ با **هیچ نوع تست واحدی** پیدا نمی‌شد. تایپ‌اسکریپت
سالم بود (بولین وجود داشت)، ظاهر دکمه سالم بود، و کلیک هیچ خطایی نمی‌داد.
تنها راه، مقایسهٔ **رفتار** با کد .NET بود.
