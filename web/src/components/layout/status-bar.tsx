import { CircleCheck } from "lucide-react";
import { formatJalali, toPersianDigits } from "@/lib/persian";

/**
 * نوار وضعیت — کارت شناور، عیناً `.f-sbar` نسخهٔ اصلی:
 *   height 24px · margin 0 10px 10px · padding 0 8px · gap 12px
 *   background cream · border 1px line · radius 10px · shadow-rest
 */
export function StatusBar({ section, fieldCount, ruleCount }: {
  section?: string;
  fieldCount?: number;
  ruleCount?: number;
}) {
  return (
    <footer
      className="flex h-6 items-center gap-[12px] overflow-hidden border border-line bg-cream px-2 text-2xs text-muted shadow-rest"
      style={{ margin: "0 10px 10px", borderRadius: 10 }}
    >
      <span className="flex flex-none items-center gap-1">
        <CircleCheck className="h-3 w-3 text-forest" />
        ذخیرهٔ خودکار محلی
      </span>

      {fieldCount !== undefined && (
        <span className="hidden flex-none sm:inline">
          {toPersianDigits(fieldCount)} فیلد · {toPersianDigits(ruleCount ?? 0)} قاعده
        </span>
      )}
      {section && <span className="hidden flex-none truncate md:inline">{section}</span>}

      <span className="flex-1" />

      <span className="num hidden flex-none sm:inline">{formatJalali()}</span>
      <span className="hidden flex-none lg:inline">
        <kbd className="kbd">F2</kbd> ذخیره · <kbd className="kbd">F9</kbd> بازمحاسبه ·{" "}
        <kbd className="kbd">Esc</kbd> انصراف
      </span>
    </footer>
  );
}
