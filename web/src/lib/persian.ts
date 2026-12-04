/**
 * ابزارهای متن فارسی — قاعدهٔ پروژه: ذخیره همیشه لاتین، نمایش همیشه با رقم فارسی.
 */

const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** رقم‌های لاتین را به فارسی تبدیل می‌کند؛ بقیهٔ نویسه‌ها دست نمی‌خورند. */
export function toPersianDigits(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

/** رقم‌های فارسی/عربی را به لاتین برمی‌گرداند — پیش از اعتبارسنجی یا ذخیره. */
export function toLatinDigits(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

/** عدد با جداکنندهٔ هزارگان و رقم فارسی — «۱۲٬۳۴۵». */
export function formatNumber(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
  return toPersianDigits(formatted.replace(/,/g, "٬"));
}

/** مبلغ پولی — «۱۲٬۳۴۵٬۶۰۰». */
export function formatMoney(value: number | null | undefined): string {
  return formatNumber(value === null || value === undefined ? null : Math.round(value));
}

/* ------------------------------------------------------------------ تاریخ جلالی */

const J_MONTHS = [
  "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
  "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"
];

/** تبدیل میلادی → جلالی (الگوریتم استاندارد، بدون وابستگی خارجی). */
export function toJalali(date: Date): { year: number; month: number; day: number } {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  const gDaysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (gy % 4 === 0 && (gy % 100 !== 0 || gy % 400 === 0)) gDaysInMonth[1] = 29;

  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) + gd;
  for (let i = 0; i < gm - 1; i++) days += gDaysInMonth[i];

  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  const monthDays = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];
  let jm = 1;
  while (jm <= 12 && days >= monthDays[jm - 1]) {
    days -= monthDays[jm - 1];
    jm++;
  }
  return { year: jy, month: jm, day: days + 1 };
}

/** تاریخ کوتاه جلالی — «۱۴۰۵/۰۹/۱۳». */
export function formatJalali(date: Date = new Date()): string {
  const { year, month, day } = toJalali(date);
  const pad = (n: number) => String(n).padStart(2, "0");
  return toPersianDigits(`${year}/${pad(month)}/${pad(day)}`);
}

/** تاریخ بلند جلالی — «۱۳ آذر ۱۴۰۵». */
export function formatJalaliLong(date: Date = new Date()): string {
  const { year, month, day } = toJalali(date);
  return `${toPersianDigits(day)} ${J_MONTHS[month - 1]} ${toPersianDigits(year)}`;
}

/** نام ماه جلالی از شمارهٔ ۱ تا ۱۲. */
export function jalaliMonthName(month: number): string {
  return J_MONTHS[month - 1] ?? "";
}
