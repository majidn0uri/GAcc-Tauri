import { CircleCheck } from "lucide-react";
import { formatJalali, toPersianDigits } from "@/lib/persian";

/** نوار وضعیت ۲۴px — تمام‌عرض، پایین سند؛ همان جایگاه نسخهٔ اصلی. */
export function StatusBar({ section, fieldCount, ruleCount }: {
  section?: string;
  fieldCount?: number;
  ruleCount?: number;
}) {
  return (
    <footer className="flex h-6 flex-none items-center gap-3 overflow-hidden border-t border-line bg-cream px-3 text-2xs text-muted">
      <span className="flex items-center gap-1">
        <CircleCheck className="h-3 w-3 text-forest" />
        ذخیرهٔ خودکار محلی
      </span>
      {fieldCount !== undefined && (
        <span className="hidden sm:inline">
          {toPersianDigits(fieldCount)} فیلد · {toPersianDigits(ruleCount ?? 0)} قاعده
        </span>
      )}
      {section && <span className="hidden truncate md:inline">{section}</span>}
      <span className="flex-1" />
      <span className="num hidden sm:inline">{formatJalali()}</span>
      <span className="hidden lg:inline">
        <kbd className="kbd">F2</kbd> ذخیره · <kbd className="kbd">F9</kbd> بازمحاسبه ·{" "}
        <kbd className="kbd">Esc</kbd> انصراف
      </span>
    </footer>
  );
}
