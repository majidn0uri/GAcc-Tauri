import { Info } from "lucide-react";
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
      className="flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1 py-1 border border-line bg-cream px-2 text-2xs text-muted shadow-rest"
      style={{ margin: "0 10px 10px", borderRadius: 10 }}
    >
      <span className="flex flex-none items-center gap-1">
        <Info className="h-3 w-3 text-forest" />
        {fieldCount !== undefined ? "فقط نمایش — بدون ذخیره" : "پوستهٔ نمایشی"}
      </span>

      {fieldCount !== undefined && (
        <span className="flex-none">
          {toPersianDigits(fieldCount)} فیلد · {toPersianDigits(ruleCount ?? 0)} قاعده
        </span>
      )}
      {section && <span className="hidden flex-none truncate md:inline">{section}</span>}

      <span className="flex-1" />

      <span className="num flex-none">{formatJalali()}</span>
    </footer>
  );
}
