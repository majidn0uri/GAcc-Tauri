# بازبینی گذشته با تقدم UI/UX

دامنه: بازبینی source تغییرات ممیزی۱/۲، گزارش‌ها و شواهد WPF موجود تا PR13، و وضعیت دو مخزن. این سند آزمون مجدد همهٔ صفحه‌ها/پلتفرم‌ها یا تأیید کامل نیست.

|گروه تغییرات قبلی|شواهد و وضعیت UI/UX|
|---|---|
|حداقل/جای‌گذاری پنجره و DPI|جلوگیری از خروج پنجره از WorkArea مفید است؛ DPI کسری/چندمانیتور و صفحهٔ فیزیکی کوچک هنوز بازند.|
|بزرگ‌شدن مستقل متن|حفظ ترجیح کاربر و ارتفاع محتوایی درست است؛ تغییر واقعی OS slider و همهٔ کنترل‌ها ثابت نشده‌اند.|
|فوکوس جدول خالی/پُر و اسکرول مقصد|آزمون‌ها رسیدن و خروج را در نمونه‌ها نشان می‌دهند؛ همهٔ workflowها/ورودی سخت‌افزاری/Narrator تأیید نشده‌اند.|
|Auto عرض ستون‌ها|بریدگی داخلی نمونهٔ TEST را کاهش می‌دهد، ولی پهنای زیاد با متن واقعی بلند، گم‌شدن زمینهٔ ردیف و کارایی اسکرول افقی بازند.|
|عنوان/وضعیت با Auto و Wrap|بریدگی نمونه‌ها رفع شد؛ قرارگیری دائمی کنترل‌های پنجره در ردیف جدا حتی در فضای کافی و مصرف ارتفاع زیاد، ریسک UX واقعی و نیازمند بازبینی است؛ بی‌قید «بهتر» اعلام نمی‌شود.|
|نوار گردش/تب‌های داخلی|ارتفاع متن و scrollbar قابل‌دید بهتر شد؛ افزایش ارتفاع و اسکرول‌های تو‌در‌تو همچنان هزینهٔ تجربه دارند.|
|فیلدهای نمایشی با Wrap|بریدگی داخل کادر رفع شد؛ ادامهٔ متن ممکن است پایین viewport باشد. شمار نمونه‌ها با مدل و دسترسی تک‌تک فیلدها هنوز باید مستقل کنترل شود.|
|خطای کدهای نامعتبر فرم در آزمون|ادعای قدیمیِ پوشش سه فرم پس گرفته شد؛ PR10 هویت واقعی را کنترل کرد. نتایج قدیمی جایگزین این کنترل نیستند.|
|دکمه‌ها/وضعیت‌های نمایشی|وجود متن «ذخیرهٔ خودکار»، میان‌برها و دکمهٔ فیلدهای بیشتر اثبات handler/ذخیره‌سازی نیست. پیام گمراه‌کننده و affordance بدون عملکرد باید جدا بررسی و رفع شوند؛ قابلیت مالی تأیید نشده است.|
|React/Tauri و Blazor|WPF-only screenshot اثبات برابری یا کیفیت UX این دو نیست. بازبینی تعاملی فعلی آن‌ها هنوز انجام نشده؛ تغییرات storefront در این گام مجاز نشده‌اند.|

## نتیجهٔ صادقانه
نمی‌توان گفت «تمام تغییرات قبلی هیچ اصل UI/UX را نقض نکرده‌اند». برخی مشکلات رفع شده‌اند، ولی ریسک‌ها و موارد باز بالا واقعی‌اند. گزارش‌های قبلی فقط در حدود معیارهای نوشته‌شده معتبرند و مهر تأیید UX کلی نیستند.

## ترتیب ادامه
ابتدا اعتبار نمونه‌برداری فیلدها و دسترسی محتوای کامل بررسی شود؛ سپس فضای اشغال‌شدهٔ chrome در حالت عادی/متن بزرگ و affordanceهای نمایشی تعیین تکلیف شوند. بخش سوم ممیزی تا تعیین تکلیف یافته‌های عملی بخش دوم شروع نمی‌شود. تغییر حساس به سلسله‌مراتب یا حذف عملیات نیازمند شاهد/تصمیم روشن است؛ عدد ارتفاع دلخواه جای UX review را نمی‌گیرد.


## Accounting web honesty follow-up
See [bounded corrections and remaining UX gaps](../accounting-responsive/web-ui-honesty.md). Browser checks do not constitute full UX acceptance; title KPI mock values and other interactive-looking placeholders remain open.


## Web title count consistency
[Field/rule title counts](../accounting-responsive/web-title-counts.md) now use current form arrays in both web renderers. Status/version demonstration values and other consumers remain open; this is not full UX acceptance.


## Explicit demo title
[Demo status correction](../accounting-responsive/web-title-status.md): both web titles now say نمایشی and omit mock status/version KPIs. This supersedes the open title-status item above, not the remaining workflow/content or interactive-control backlog.


## Display-only base field guidance
[Semantic field display](../accounting-responsive/web-field-display.md) replaces pretend base select/upload and readonly placeholder input widgets in accounting web. This closes only the base field-zone issue, not editing, extra tabs, accessibility task success or nested scrolling.


## All-rules disclosure
[Rules disclosure](../accounting-responsive/web-rules-disclosure.md) replaces missing-target hash links with native, keyboard-operable full rule lists. Rules are explicitly unassessed catalog guidance, not validation results. Screenshot review prompted a Blazor full-row wrapping fix.


## Demo documents/workflow and hidden-panel correction
[Demo-content review](../accounting-responsive/web-demo-content.md) labels mock documents/events and repairs the Blazor sample-flow action. Screenshot review found inactive React hidden panels still consuming flex height; scoped display:none and stronger geometry checks added. Prior isVisible-only passes are not complete tab-visibility evidence. History table clipping remains open.


## Readable sample-history table
[History wrapping](../accounting-responsive/web-history-wrap.md) removes nowrap/clipping and fits four columns into the React history container. 18 local contexts include injected root text factor2; not real zoom/DPI or full UX certification.


## Extra-field display and clipping
[Extra field correction](../accounting-responsive/web-extra-display.md) uses semantic sample guidance and actual counts. Mobile image review found Blazor grid-zone clipping; removed inappropriate grid sizing and added field-within-section geometry assertion. DOM visibility alone was insufficient.


## Vertical wheel boundary handoff in accounting web
[Browser wheel boundary review](../accounting-responsive/web-wheel-chaining.md):16 failing synthetic boundary contexts fixed by allowing native vertical chaining while retaining horizontal containment;8 inner-capacity cases retained. Browser automation with explicit DOM fixtures is not hardware or real-data UX certification.


## Print continuation page identity
[Print page context](../accounting-responsive/print-page-identity.md) repeats actual code/demo warning in tested Chromium PDFs. Fixed-position prototype failed last-page checks and was rejected; final margin-box output passes35-page extraction/position checks. Not proof for other engines or real printers.


## Workflow action and natural keyboard scroll review
[Flow action review](../accounting-responsive/web-flow-navigation.md) replaces missing-target history links with actual sample flow-tab selection. Natural keyboard scrolling passed13 overflowing contexts,3 needed no scroll; no needless focus stop added. Initial bottom-position probe issue corrected without product changes.


## Browser/native action honesty
[Browser title action review](../accounting-responsive/browser-window-actions.md) removes browser-only no-op minimize/maximize controls while retaining native Tauri calls. Home navigation now has home semantics rather than close-window semantics. Browser tests are not native runtime proof.


## Cross-engine confirmation without unnecessary UI change
[Three-engine scroll review](../accounting-responsive/cross-engine-scroll.md):72 wheel contexts and39 overflowing natural-keyboard contexts pass,9 no-overflow cases not counted. No defect found in this bounded matrix; no product UI modified. Browser automation is not Safari/device/hardware or full accessibility certification.


## Form landmarks and heading navigation
[Structural a11y repair](../accounting-responsive/web-a11y-structure.md):main/h1/h2 semantics without selected-container geometry changes.20 zero-violation axe contexts still have15 incomplete-review contexts; do not equate automated success with WCAG/manual accessibility acceptance.


## Test focus, not only normal colors
[Olive sidebar focus](../accounting-responsive/web-sidebar-focus.md):local light side-accent replaces dark page forest for focus outline only.4 keyboard-sequence contexts;computed paper contrast2.710→11.580. No claim of full palette or assistive-technology acceptance.


### Confirm focus in other engines
Existing olive focus repair verified in Firefox/WebKit as well as Chromium:12 contexts,actual focus-visible confirmed. Test now records engine/version. No inference of real Safari, hardware or full keyboard navigation acceptance.


## Do not let a closed tooltip retain Escape ownership
[Repeated mobile drawer review](../accounting-responsive/mobile-drawer-escape.md):3/30 initial failures,30/30 after state-scoped tooltip animation.3nested-layer cases confirm true open tooltip closes before drawer. No unconditional dialog Escape override or hidden retry.


## Explicit drawer endpoint wrap
[Mobile focus boundaries](../accounting-responsive/mobile-drawer-boundaries.md):24local contexts forward/backward endpoint wrap and single-Escape focus return pass. Programmatic endpoints,not full keyboard discovery or screen-reader acceptance. No extra product fix required.


## Recompute focus boundaries after filtering
[Mobile search review](../accounting-responsive/mobile-search-focus.md):24local no-match/cleared scenarios pass;search focus retained and endpoints re-queried. Existing empty notice verified,not screen-reader announcement certified. No product fix needed.


## Modal cleanup across tablet/desktop thresholds
[Resize lifecycle](../accounting-responsive/drawer-resize-lifecycle.md):24local paths390→700/1049/1050/1280→390 pass modal cleanup,functional content focus/navigation and reopen/Escape return. Viewport-only,not DPI/hardware proof. No product change needed.


## Preserve route/history evidence as repeatable tests
[Drawer route and history](../accounting-responsive/drawer-route-history.md):local-only probes promoted and rerun,12route+12history contexts;history24legs. Repeated matrix,not new coverage. Closed-sidebar inert intentionally preserved;exact tab/scroll restoration not certified.


## Read current source before treating old gaps as missing code
[Audit2 current/historical split](../accounting-responsive/audit2-current-status.md):WPF text-size bridge already exists;old unimplemented/main-untouched snapshots are not current status.111source resource references consistent;not fresh Windows/physical-slider evidence. No duplicate native feature added.


## Read native artifacts,not only green workflow state
[Fresh Windows verification](../accounting-responsive/windows-text-size-refresh.md):6jobs and6artifactJSONs pass on source abc771b,75text targets×4factor cases;bounded native-runner evidence. No physical OS slider/AT/global UX claim.


## A green summary is not native Contrast acceptance
[Package 1 native Windows verification](../accounting-responsive/wpf-native-contrast.md): source-hash-verified user execution, all seven test groups, exact restoration and eight independently reviewed images close the bounded Contrast package. Earlier green CI images exposed a real form/dashboard bleed; that was repaired and the supplied images confirm the repaired layout. Hosted CI's billing block is not hidden or mislabeled as success. Five packages remain; no Narrator/DPI/physical Text Size or zero-clipping claim. Raw user artifacts stay out of Git.


## Audit2 package 2: verified real Windows Text Size
Source-verified local Windows10 v5 evidence: 87/87 source hashes, ten stages pass, five real Settings slider/Apply transitions 125/150/200/225/100, 88 persistent targets per transition, 440 comparisons/zero mismatches, <=1.955s sampled convergence bound and exact original percentage/raw value/fonts restoration. All seven package2 images reviewed. Fixed production live-SystemFonts double scaling with a session-stable normalized baseline; regression gate, timing and watchdog cleanup hardened. This is not hosted-CI or all-forms clipping/Narrator/multi-monitor acceptance. Raw user reports stay outside Git. Normal Git/main publication explicitly authorized after evidence review; package2 closes only on successful merges.


## Audit2 package3: real mixed-DPI evidence accepted, bounded scope
DotNet d73f56d source-verified local Windows report: 89/89 inputs and manifest digest match, all six stages pass, real same-HWND DPI96→168→96 roundtrip on two adjacent 1920x1080 displays, two genuine DPI messages, native/WPF agreement, normal/maximize/restore within each workarea and original geometry/monitor/DPI restored. All six images reviewed. Fixed production destination-workarea fit after DPI and normal-state restoration; observer placement/tolerance unchanged, production fit count observed. Earlier 106-DPI single-display 54-context matrix and same-DPI dual-display pass retain their exact revisions/scopes. Not physical screenshot/all glyphs/all forms/Narrator, negative topology, alternate resolutions or active drag/touch during transition acceptance. Standard Git/main integration authorized; no hosted-CI success claimed. Raw reports excluded from Git.
