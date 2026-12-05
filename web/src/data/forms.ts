/**
 * کاتالوگ هشت فرم — ترجمهٔ مستقیم GAcc.Forms/FormCatalog.cs نسخهٔ .NET.
 * منبع واحدِ حقیقت برای هر دو اپ وب و ویندوز؛ هیچ عنوان تکراری به‌جای «کد» برای ناوبری استفاده نمی‌شود.
 */
import type { FormShellModel, FormSectionInfo, UnitInfo } from "@/types/models";

export const SECTIONS = ["بودجه و اعتبارات", "حسابداری"] as const;
export type SectionKey = (typeof SECTIONS)[number];

interface FormSeed {
  code: string;
  title: string;
  section: SectionKey;
  status: string;
  documentTitle: string;
  fields: Array<[string, "number" | "select" | "text" | "date" | "upload", string, boolean]>;
  rules: string[];
  flow: Array<[string, boolean, boolean]>;
  kpis: Array<[string, string, string]>;
}

/* ستون‌های گرید هر فرم — مستقیماً از FormCatalog.cs نسخهٔ اصلی .NET:
   همان ترتیب، همان عنوان‌ها (با فاصلهٔ ساده، نه نیم‌فاصله) و همان عرض‌ها. */
const GRID_COLUMNS: Record<string, { key: string; title: string; width?: string; numeric?: boolean }[]> = {
  "BGT-AGR-01": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "نوع سند" },
    { key: "c2", title: "شمارهٔ موافقتنامه" },
    { key: "c3", title: "سال مالی" },
    { key: "c4", title: "دستگاه اجرایی" },
    { key: "c5", title: "طرح / پروژه" },
    { key: "status", title: "وضعیت", width: "90px" }
  ],
  "BGT-AGR-02": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "موافقتنامه مبدأ" },
    { key: "c2", title: "شمارهٔ اصلاحیه" },
    { key: "c3", title: "نوع اصلاح" },
    { key: "c4", title: "مبلغ اصلاح", width: "120px", numeric: true },
    { key: "c5", title: "مدت تمدید" },
    { key: "status", title: "وضعیت", width: "90px" }
  ],
  "BGT-ALL-01": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "سال مالی" },
    { key: "c2", title: "شمارهٔ تخصیص خزانه" },
    { key: "c3", title: "تاریخ تخصیص" },
    { key: "c4", title: "دورهٔ تخصیص" },
    { key: "c5", title: "دستگاه اجرایی" },
    { key: "status", title: "وضعیت", width: "90px" }
  ],
  "BGT-ALL-02": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "تخصیص مبدأ" },
    { key: "c2", title: "مبلغ کل تخصیص", width: "120px", numeric: true },
    { key: "c3", title: "توزیع واحدها" },
    { key: "c4", title: "تاریخ توزیع" },
    { key: "c5", title: "مرجع" },
    { key: "status", title: "وضعیت", width: "90px" }
  ],
  "ACC-BOK-01": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "بازهٔ تاریخ" },
    { key: "c2", title: "سطح" },
    { key: "c3", title: "حساب" },
    { key: "c4", title: "نوع سند" },
    { key: "c5", title: "شامل ابطال شده" },
    { key: "status", title: "وضعیت", width: "90px" }
  ],
  "ACC-BOK-02": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "بازهٔ تاریخ" },
    { key: "c2", title: "سطح حساب" },
    { key: "c3", title: "حساب" },
    { key: "c4", title: "فقط دارای گردش" },
    { key: "c5", title: "ارز" },
    { key: "status", title: "وضعیت", width: "90px" }
  ],
  "ACC-CLS-01": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "سال مالی" },
    { key: "c2", title: "سال جدید" },
    { key: "c3", title: "پیش نیازها" },
    { key: "c4", title: "حساب های موقت" },
    { key: "c5", title: "سند افتتاحیه" },
    { key: "status", title: "وضعیت", width: "90px" }
  ],
  "ACC-CLS-02": [
    { key: "row", title: "ردیف", width: "40px" },
    { key: "c1", title: "سال مالی" },
    { key: "c2", title: "حساب های درآمدی" },
    { key: "c3", title: "حساب های هزینه ای" },
    { key: "c4", title: "نتیجه (مازاد/کسری)" },
    { key: "c5", title: "سند اختتامیه" },
    { key: "status", title: "وضعیت", width: "90px" }
  ]
};

const SEEDS: FormSeed[] = [
  {
    code: "BGT-AGR-01",
    title: "فرم 1",
    section: "بودجه و اعتبارات",
    status: "در گردش",
    documentTitle: "سند پشتیبان موافقتنامه — ابلاغ، مبادله، اص",
    fields: [
      ["نوع سند", "select", "ابلاغ / مبادله / اصلاحیه", true],
      ["شمارهٔ موافقتنامه", "text", "یکتا در (سال، نوع)", true],
      ["سال مالی", "number", "باز", true],
      ["دستگاه اجرایی", "select", "از ساختار", true],
      ["طرح / پروژه", "select", "فقط طرح های دارای کد", true],
      ["مبلغ موافقتنامه", "number", "> ۰", true],
      ["نوع اعتبار", "select", "سرمایه ای / هزینه ای", true],
      ["تاریخ ابلاغ", "date", "—", true],
      ["مرجع ابلاغ", "select", "سازمان برنامه مرکز / استان", true],
      ["پیوست فنی", "upload", "PDF ≤ ۱۰MB", true],
      ["وضعیت امضا", "select", "پیش نویس / امضاشده / ابلاغ شده", true],
    ],
    rules: [
      "اصلاحیه فقط برای موافقتنامهٔ «ابلاغ شده» صادر می شود.",
      "جمع اصلاحیه ها نباید کاهش اعتبار زیر صفر ایجاد کند.",
      "طرح باید کد پروژه داشته باشد تا موافقتنامه قابل ثبت باشد.",
    ],
    flow: [
      ["تنظیم", true, false],
      ["ابلاغ", false, true],
      ["مبادله", false, false],
      ["لازم الاجرا", false, false],
    ],
    kpis: [
      ["فیلد", "۱۲", "neutral"],
      ["قاعده", "۳", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
  {
    code: "BGT-AGR-02",
    title: "فرم 2",
    section: "بودجه و اعتبارات",
    status: "در گردش",
    documentTitle: "سند پشتیبان اصلاحیهٔ موافقتنامه",
    fields: [
      ["موافقتنامه مبدأ", "select", "ابلاغ شده", true],
      ["شمارهٔ اصلاحیه", "text", "یکتا", true],
      ["نوع اصلاح", "select", "افزایش مبلغ / کاهش مبلغ / تمدید مدت / اصلاح فن", true],
      ["مبلغ اصلاح", "number", "الزامی در افزایش/کاهش", false],
      ["مدت تمدید", "number", "الزامی در تمدید", false],
      ["تاریخ اثر", "date", "—", true],
      ["مرجع تصویب", "text", "—", true],
      ["پیوست", "upload", "PDF ≤ ۱۰MB", true],
    ],
    rules: [
      "اصلاحیهٔ موافقتنامه فقط برای موافقتنامهٔ «ابلاغ شده» صادر می شود — همان قاعدهٔ BGT-AGR-01.V01 (R-21).",
      "مبلغ اصلاح نباید اعتبار موافقتنامه را منفی کند.",
      "شمارهٔ اصلاحیه یکتا باشد.",
      "اصلاحیه بدون پیوست مصوبه ثبت نمی شود.",
    ],
    flow: [
      ["درخواست", true, false],
      ["تأیید", false, true],
      ["مبادله", false, false],
      ["اعمال", false, false],
    ],
    kpis: [
      ["فیلد", "۹", "neutral"],
      ["قاعده", "۴", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
  {
    code: "BGT-ALL-01",
    title: "فرم 1",
    section: "بودجه و اعتبارات",
    status: "در گردش",
    documentTitle: "سند پشتیبان ثبت تخصیص اعتبار",
    fields: [
      ["سال مالی", "number", "باز بودن سال", true],
      ["شمارهٔ تخصیص خزانه", "text", "یکتا در سال", true],
      ["تاریخ تخصیص", "date", "داخل دورهٔ ابلاغ", true],
      ["دورهٔ تخصیص", "select", "ماهانه / سه ماهه / شش ماهه / سالانه", true],
      ["دستگاه اجرایی", "select", "از ساختار", true],
      ["ردیف بودجه", "select", "فقط ردیف های تأییدشدهٔ همان دستگاه", true],
      ["مبلغ تخصیص", "number", "> ۰", true],
      ["نوع تخصیص", "select", "نقدی / غیرنقدی", true],
      ["شمارهٔ سند خزانه", "text", "—", false],
      ["پیوست ابلاغ", "upload", "PDF ≤ ۵MB", true],
    ],
    rules: [
      "مبلغ تخصیص (جمع تخصیص های ردیف) نباید از اعتبار مصوب همان ردیف بیشتر شود.",
      "تخصیص فقط به ردیف تأییدشده و در سال باز.",
      "شمارهٔ تخصیص خزانه در سال یکتا باشد.",
      "تاریخ تخصیص نباید در دورهٔ قفل شده بیفتد.",
    ],
    flow: [
      ["پیش نویس", true, false],
      ["تأییدشده", false, true],
      ["ابلاغ شده", false, false],
      ["مصرف شده", false, false],
    ],
    kpis: [
      ["فیلد", "۱۱", "neutral"],
      ["قاعده", "۴", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
  {
    code: "BGT-ALL-02",
    title: "فرم 2",
    section: "بودجه و اعتبارات",
    status: "در گردش",
    documentTitle: "سند پشتیبان توزیع تخصیص بین واحدها",
    fields: [
      ["تخصیص مبدأ", "select", "تخصیص تأییدشده", true],
      ["مبلغ کل تخصیص", "text", "—", true],
      ["توزیع واحدها", "text", "واحد · مبلغ · جمع = مبلغ کل", true],
      ["تاریخ توزیع", "date", "—", true],
      ["مرجع", "text", "مصوبهٔ داخلی", true],
    ],
    rules: [
      "جمع توزیع باید دقیقاً برابر مبلغ تخصیص باشد.",
      "هر واحد فقط یک سهم از یک تخصیص دارد.",
      "تخصیص یک واحد نباید دوباره توزیع شود.",
      "توزیع در دورهٔ قفل شده ممنوع.",
    ],
    flow: [
      ["پیش نویس", true, false],
      ["در انتظار تأیید", false, true],
      ["تأییدشده", false, false],
      ["اصلاح شده", false, false],
    ],
    kpis: [
      ["فیلد", "۶", "neutral"],
      ["قاعده", "۴", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
  {
    code: "ACC-BOK-01",
    title: "فرم 1",
    section: "حسابداری",
    status: "در گردش",
    documentTitle: "سند پشتیبان دفتر روزنامه",
    fields: [
      ["بازهٔ تاریخ", "date", "داخل سال", true],
      ["سطح", "select", "سند / آرتیکل", true],
      ["حساب", "select", "فیلتر یک حساب", false],
      ["نوع سند", "select", "همه / دستی / سیستمی", true],
      ["شامل ابطال شده", "text", "—", true],
    ],
    rules: [
      "فقط اسناد قطعی در دفتر روزنامه می آیند.",
      "اسناد به ترتیب تاریخ و شماره نمایش داده می شوند.",
      "جمع بدهکار و بستانکار دفتر باید برابر باشد.",
      "دفتر روزنامه: همهٔ رفتارهای مرجع SYS-RPT-01 (R-22/R-23) — فقط خواندنی · صفحه بندی سمت سرور (۱۰۰ ردیف) · اجرا روی snapshot · خروجی اکسل/PDF با سرصفحهٔ ",
    ],
    flow: [
      ["انتخاب", true, false],
      ["محاسبه", false, true],
      ["نمایش", false, false],
      ["خروجی", false, false],
    ],
    kpis: [
      ["فیلد", "۶", "neutral"],
      ["قاعده", "۴", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
  {
    code: "ACC-BOK-02",
    title: "فرم 2",
    section: "حسابداری",
    status: "در گردش",
    documentTitle: "سند پشتیبان دفتر کل و معین",
    fields: [
      ["بازهٔ تاریخ", "date", "—", true],
      ["سطح حساب", "select", "کل / معین / تفصیلی", true],
      ["حساب", "select", "همه / یک حساب", false],
      ["فقط دارای گردش", "text", "—", true],
      ["ارز", "select", "ریال / ارزی", true],
    ],
    rules: [
      "ماندهٔ ابتدای دوره از گردش قبل محاسبه می شود، نه از فیلد ذخیره شده.",
      "ماندهٔ انتهای دوره باید با تراز همان تاریخ برابر باشد.",
      "اسناد ابطال شده در گردش نمی آیند اما در گزارش جدا دیده می شوند.",
      "گزارش بزرگ به صف می رود، نه صفحهٔ منتظر.",
    ],
    flow: [
      ["دوره", true, false],
      ["محاسبه", false, true],
      ["نمایش", false, false],
      ["خروجی", false, false],
    ],
    kpis: [
      ["فیلد", "۶", "neutral"],
      ["قاعده", "۴", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
  {
    code: "ACC-CLS-01",
    title: "فرم 1",
    section: "حسابداری",
    status: "در گردش",
    documentTitle: "سند پشتیبان عملیات پایان دوره و سند افتتاح",
    fields: [
      ["سال مالی", "number", "سال پایان یافته", true],
      ["سال جدید", "number", "سال تعریف شده", true],
      ["پیش نیازها", "select", "تراز صفر / مغایرت بانکی تأییدشده / موجودی ها ت", true],
      ["حساب های موقت", "text", "درآمد و هزینهٔ سال", true],
      ["سند افتتاحیه", "text", "پس از تولید", true],
      ["تاریخ", "date", "—", true],
    ],
    rules: [
      "عملیات پایان دوره بدون تراز صفر ممکن نیست.",
      "همهٔ پیش نیازها باید تیک بخورند.",
      "سند افتتاحیه باید متوازن و فقط شامل حساب های دائمی باشد.",
      "برای یک سال فقط یک سند افتتاحیه.",
    ],
    flow: [
      ["آماده سازی", true, false],
      ["سند افتتاحیه", false, true],
      ["تأیید", false, false],
      ["بسته", false, false],
    ],
    kpis: [
      ["فیلد", "۷", "neutral"],
      ["قاعده", "۵", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
  {
    code: "ACC-CLS-02",
    title: "فرم 2",
    section: "حسابداری",
    status: "در گردش",
    documentTitle: "سند پشتیبان سند اختتامیه",
    fields: [
      ["سال مالی", "number", "سال با اسناد ثبت شده", true],
      ["حساب های درآمدی", "text", "—", true],
      ["حساب های هزینه ای", "text", "—", true],
      ["نتیجه (مازاد/کسری)", "number", "—", true],
      ["سند اختتامیه", "text", "—", true],
      ["تاریخ", "date", "آخرین روز سال", true],
    ],
    rules: [
      "سند اختتامیه فقط پس از قطعی بودن همهٔ اسناد سال صادر می شود.",
      "سند باید متوازن باشد.",
      "حساب های دائمی در این سند بسته نمی شوند.",
      "پس از صدور، سال باید قفل شود.",
    ],
    flow: [
      ["پیش نویس", true, false],
      ["بررسی", false, true],
      ["تأییدشده", false, false],
      ["قطعی", false, false],
    ],
    kpis: [
      ["فیلد", "۷", "neutral"],
      ["قاعده", "۴", "neutral"],
      ["وضعیت", "در گردش", "good"],
      ["نسخه", "۱", "neutral"],
    ],
  },
];


/** تشخیص واحد از کد پایدار (BGT-* ⇒ واحد ۱، ACC-* ⇒ واحد ۲) — همان قاعدهٔ GroupsFor. */
function unitOf(code: string): 0 | 1 {
  return code.startsWith("BGT-") ? 0 : 1;
}

/** چهار کد هر بخش به ترتیب — هویت ناوبری. */
const UNIT_CODES: Record<SectionKey, string[]> = {
  "بودجه و اعتبارات": ["BGT-AGR-01", "BGT-AGR-02", "BGT-ALL-01", "BGT-ALL-02"],
  "حسابداری": ["ACC-BOK-01", "ACC-BOK-02", "ACC-CLS-01", "ACC-CLS-02"]
};

function stripIcon(section: SectionKey): string {
  return section === "بودجه و اعتبارات" ? "wallet" : "book-open";
}

function buildForm(seed: FormSeed): FormShellModel {
  const unitCodes = UNIT_CODES[seed.section];
  const groups = [0, 1].map((group) => ({
    title: `گروه ${group === 0 ? "۱" : "۲"}`,
    icon: stripIcon(seed.section),
    expanded: unitCodes.slice(group * 2, group * 2 + 2).includes(seed.code),
    items: [0, 1].map((index) => ({
      title: `فرم ${index === 0 ? "۱" : "۲"}`,
      code: unitCodes[group * 2 + index]
    }))
  }));

  return {
    code: seed.code,
    title: seed.title,
    section: seed.section,
    status: seed.status,
    documentTitle: seed.documentTitle,
    sectionFormCount: 4,
    kpis: seed.kpis.map(([label, value, tone]) => ({
      label,
      value,
      tone: (tone === "good" ? "good" : tone === "warning" ? "warning" : "neutral") as
        | "good"
        | "warning"
        | "neutral"
    })),
    tabs: [
      { key: "fields", label: "مشخصات", pinned: true },
      { key: "rows", label: "ردیف‌ها", badge: "۷ ستون" },
      { key: "docs", label: "مستندات", badge: "۱" },
      { key: "flow", label: "گردش و تاریخچه" },
      { key: "extra", label: "فیلدهای تکمیلی", badge: "۷" }
    ],
    groups,
    fields: seed.fields.map(([label, kind, placeholder, required]) => ({
      label,
      kind,
      placeholder,
      required
    })),
    // ستون‌ها عیناً از FormCatalog.cs نسخهٔ اصلی، با همان ترتیب و عنوان
    gridColumns: GRID_COLUMNS[seed.code] ?? [],
    rules: seed.rules.map((text) => ({ text, severity: "warning" as const })),
    flow: seed.flow.map(([title, done, current]) => ({ title, done, current }))
  };
}



/** همهٔ فرم‌ها به ترتیب کاتالوگ. */
export const FORMS: FormShellModel[] = SEEDS.map(buildForm);

const byCode = new Map(FORMS.map((f) => [f.code, f]));

/** فرم با کد؛ کد ناشناس به فرم پایه برمی‌گردد (همان قاعدهٔ FormCatalog.Get). */
export function getForm(code: string | undefined | null): FormShellModel {
  return (code && byCode.get(code)) || FORMS[0];
}

export function findForm(code: string | undefined | null): FormShellModel | undefined {
  return code ? byCode.get(code) : undefined;
}

export function formsOfSection(section: string): FormShellModel[] {
  return FORMS.filter((f) => f.section === section);
}

/** فهرست بخش‌ها — همان FormSectionCatalog. */
export const FORM_SECTIONS: FormSectionInfo[] = [
  { title: "بودجه و اعتبارات", code: "BGT-AGR-01", count: 4 },
  { title: "حسابداری", code: "ACC-BOK-01", count: 4 }
];

/** انتخاب‌گر دو واحد — همان UnitCatalog. */
export const UNITS: UnitInfo[] = [
  {
    title: "واحد ۱",
    sectionKey: "بودجه و اعتبارات",
    code: "BGT-AGR-01",
    count: formsOfSection("بودجه و اعتبارات").length
  },
  {
    title: "واحد ۲",
    sectionKey: "حسابداری",
    code: "ACC-BOK-01",
    count: formsOfSection("حسابداری").length
  }
];

export function unitOfSection(section: string): UnitInfo | undefined {
  return UNITS.find((u) => u.sectionKey === section);
}

/** نخستین فرم یک بخش؛ برای مسیر پیش‌فرض. */
export function firstOf(section: string): string | undefined {
  return formsOfSection(section)[0]?.code;
}

export { unitOf };
