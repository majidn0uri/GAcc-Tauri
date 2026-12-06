/**
 * دادهٔ نمایشی نسخهٔ ۲ — در نسخهٔ اصلی همهٔ گریدها خالی بودند و فقط فهرست پیوست‌ها
 * دیده می‌شد. این‌جا برای نمایش زندهٔ پوسته، ردیف‌های نمونهٔ هم‌خوان با ستون‌های
 * هر فرم تولید می‌شود؛ هیچ داده‌ای ذخیره یا به سرور فرستاده نمی‌شود.
 */
import type { FormShellModel, GridRow } from "@/types/models";
import { formatMoney, toPersianDigits } from "@/lib/persian";

const DEVICES = ["وزارت آموزش و پرورش", "وزارت بهداشت", "سازمان برنامه و بودجه", "استانداری تهران", "شهرداری مشهد"];
const PROJECTS = ["توسعهٔ سامانهٔ یکپارچه", "احداث سالن ورزشی", "نوسازی ناوگان", "طرح آبیاری تحت فشار", "تجهیز آزمایشگاه"];
const ACCOUNTS = ["حساب‌های دریافتنی", "موجودی نقد", "بانک ملت", "هزینهٔ حقوق", "درآمد اختصاصی"];
const STATUSES: Array<{ label: string; value: GridRow["status"] }> = [
  { label: "در گردش", value: "circulating" },
  { label: "پیش‌نویس", value: "draft" },
  { label: "تأییدشده", value: "approved" },
  { label: "بسته شده", value: "closed" }
];

let seed = 42;
function random(): number {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}
function pick<T>(arr: T[]): T {
  return arr[Math.floor(random() * arr.length)];
}

function valueFor(form: FormShellModel, columnKey: string, rowIndex: number): string {
  const titles = form.gridColumns.map((c) => c.title);
  const column = form.gridColumns.find((c) => c.key === columnKey);
  if (!column) return "—";

  if (columnKey === "row") return toPersianDigits(rowIndex + 1);

  // کپی‌های BGT-AGR-03…20 همان قالب BGT-AGR-01 را می‌گیرند.
  const code = /^BGT-AGR-(0[3-9]|1[0-9]|20)$/.test(form.code) ? "BGT-AGR-01" : form.code;

  switch (code) {
    case "BGT-AGR-01":
      if (column.title === "نوع سند") return pick(["ابلاغ", "مبادله", "اصلاحیه"]);
      if (column.title === "شمارهٔ موافقتنامه") return toPersianDigits(`1405-${(rowIndex + 1) * 37}`);
      if (column.title === "سال مالی") return toPersianDigits("1405");
      if (column.title === "دستگاه اجرایی") return pick(DEVICES);
      if (column.title === "طرح / پروژه") return pick(PROJECTS);
      break;
    case "BGT-AGR-02":
      if (column.title === "موافقتنامه مبدأ") return toPersianDigits(`1405-${(rowIndex + 2) * 37}`);
      if (column.title === "شمارهٔ اصلاحیه") return toPersianDigits(`A-${120 + rowIndex}`);
      if (column.title === "نوع اصلاح") return pick(["افزایش مبلغ", "کاهش مبلغ", "تمدید مدت"]);
      if (column.title === "مبلغ اصلاح") return formatMoney(125000000 * (rowIndex + 1));
      if (column.title === "مدت تمدید") return `${toPersianDigits(3 * (rowIndex + 1))} ماه`;
      break;
    case "BGT-ALL-01":
      if (column.title === "سال مالی") return toPersianDigits("1405");
      if (column.title === "شمارهٔ تخصیص خزانه") return toPersianDigits(`TX-${(rowIndex + 1) * 113}`);
      if (column.title === "تاریخ تخصیص") return toPersianDigits(`1405/0${(rowIndex % 9) + 1}/1${rowIndex % 9}`);
      if (column.title === "دورهٔ تخصیص") return pick(["ماهانه", "سه‌ماهه", "شش‌ماهه", "سالانه"]);
      if (column.title === "دستگاه اجرایی") return pick(DEVICES);
      break;
    case "BGT-ALL-02":
      if (column.title === "تخصیص مبدأ") return toPersianDigits(`TX-${(rowIndex + 1) * 113}`);
      if (column.title === "مبلغ کل تخصیص") return formatMoney(4800000000 + rowIndex * 250000000);
      if (column.title === "توزیع واحدها") return `${toPersianDigits(2 + (rowIndex % 3))} واحد`;
      if (column.title === "تاریخ توزیع") return toPersianDigits(`1405/0${(rowIndex % 9) + 1}/2${rowIndex % 9}`);
      if (column.title === "مرجع") return pick(["مصوبهٔ داخلی ۴۱۲", "مصوبهٔ هیئت‌مدیره", "ابلاغ معاونت"]);
      break;
    case "ACC-BOK-01":
      if (column.title === "بازهٔ تاریخ") return toPersianDigits(`1405/0${(rowIndex % 9) + 1}/01 — /31`);
      if (column.title === "سطح") return pick(["سند", "آرتیکل"]);
      if (column.title === "حساب") return pick(ACCOUNTS);
      if (column.title === "نوع سند") return pick(["دستی", "سیستمی"]);
      if (column.title === "شامل ابطال شده") return random() > 0.6 ? "بله" : "خیر";
      break;
    case "ACC-BOK-02":
      if (column.title === "بازهٔ تاریخ") return toPersianDigits(`1405/0${(rowIndex % 9) + 1}/01 — /31`);
      if (column.title === "سطح حساب") return pick(["کل", "معین", "تفصیلی"]);
      if (column.title === "حساب") return pick(ACCOUNTS);
      if (column.title === "فقط دارای گردش") return random() > 0.5 ? "بله" : "خیر";
      if (column.title === "ارز") return pick(["ریال", "ارزی"]);
      break;
    case "ACC-CLS-01":
      if (column.title === "سال مالی") return toPersianDigits("1404");
      if (column.title === "سال جدید") return toPersianDigits("1405");
      if (column.title === "پیش‌نیازها") return pick(["✓ تأیید شده", "⏳ در انتظار"]);
      if (column.title === "حساب‌های موقت") return `${toPersianDigits(2 + rowIndex)} حساب`;
      if (column.title === "سند افتتاحیه") return toPersianDigits(`OPN-${1000 + rowIndex}`);
      break;
    case "ACC-CLS-02":
      if (column.title === "سال مالی") return toPersianDigits("1404");
      if (column.title === "حساب‌های درآمدی") return `${toPersianDigits(6 + rowIndex)} حساب`;
      if (column.title === "حساب‌های هزینه‌ای") return `${toPersianDigits(11 + rowIndex)} حساب`;
      if (column.title === "نتیجه (مازاد/کسری)") return formatMoney(920000000 + rowIndex * 130000000);
      if (column.title === "سند اختتامیه") return toPersianDigits(`CLS-${2000 + rowIndex}`);
      break;
  }

  return titles.length > 0 ? "—" : "—";
}

const cache = new Map<string, GridRow[]>();

/** ردیف‌های نمونه برای یک فرم — پایدار در هر نشست. */
export function demoRows(form: FormShellModel, count = 9): GridRow[] {
  const hit = cache.get(form.code);
  if (hit) return hit;

  const rows: GridRow[] = Array.from({ length: count }, (_, i) => {
    const cells: Record<string, string> = {};
    for (const col of form.gridColumns) {
      if (col.key === "row" || col.key === "status") continue;
      cells[col.key] = valueFor(form, col.key, i);
    }
    return {
      rowNumber: i + 1,
      cells,
      status: STATUSES[i % STATUSES.length].value
    };
  });
  cache.set(form.code, rows);
  return rows;
}

export function statusLabel(status: GridRow["status"]): string {
  return STATUSES.find((s) => s.value === status)?.label ?? "—";
}

/* ---------------------------------------------------------- داشبورد مالی */
export const MONTHLY_SERIES = [
  { month: "فروردین", income: 1820, expense: 1240 },
  { month: "اردیبهشت", income: 2140, expense: 1380 },
  { month: "خرداد", income: 1960, expense: 1510 },
  { month: "تیر", income: 2310, expense: 1620 },
  { month: "مرداد", income: 2080, expense: 1430 },
  { month: "شهریور", income: 2540, expense: 1750 },
  { month: "مهر", income: 2260, expense: 1580 },
  { month: "آبان", income: 2680, expense: 1810 },
  { month: "آذر", income: 2420, expense: 1690 }
];

export const DASHBOARD_KPIS = [
  { key: "income", label: "درآمد دوره", value: 2412, unit: "میلیون ریال", trend: 8.4, icon: "trending-up" },
  { key: "expense", label: "هزینهٔ دوره", value: 1648, unit: "میلیون ریال", trend: 3.1, icon: "trending-down" },
  { key: "balance", label: "ماندهٔ خزانه", value: 5830, unit: "میلیون ریال", trend: 2.2, icon: "wallet" },
  { key: "forms", label: "فرم در گردش", value: 27, unit: "فرم", trend: -4.5, icon: "file-stack" }
];

export const RECENT_ACTIVITY = [
  { id: 1, user: "حسابدار ارشد", action: "سند افتتاحیهٔ سال ۱۴۰۵ را تأیید کرد", form: "ACC-CLS-01", time: "۱۰:۲۴" },
  { id: 2, user: "کارشناس بودجه", action: "تخصیص خزانه TX-452 را ثبت کرد", form: "BGT-ALL-01", time: "۰۹:۵۸" },
  { id: 3, user: "مدیر سامانه", action: "اصلاحیهٔ A-128 را به گردش گذاشت", form: "BGT-AGR-02", time: "۰۹:۱۲" },
  { id: 4, user: "کارشناس بودجه", action: "توزیع تخصیص بین واحدها را به‌روز کرد", form: "BGT-ALL-02", time: "دیروز" },
  { id: 5, user: "حسابدار ارشد", action: "دفتر روزنامهٔ آبان را خروجی گرفت", form: "ACC-BOK-01", time: "دیروز" }
];

export const FLOW_DISTRIBUTION = [
  { name: "پیش‌نویس", value: 8 },
  { name: "در گردش", value: 11 },
  { name: "تأییدشده", value: 5 },
  { name: "بسته", value: 3 }
];
