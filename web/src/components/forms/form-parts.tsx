import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight
} from "lucide-react";
import { Badge } from "@/components/ui/misc";
import { statusLabel } from "@/data/demo";
import type { FormField, FormShellModel, GridRow } from "@/types/models";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------- فیلد فرم */
/** Display catalog guidance, not editable or persisted record values. */
export function FieldControl({ field, span = 4 }: { field: FormField; span?: number }) {
  return (
    <dl style={{ gridColumn: `span ${span} / span ${span}`, margin: 0 }} className="accounting-field flex min-w-0 flex-col gap-[3px]">
      <dt className="text-muted" style={{ fontSize: "var(--fs-hint, 0.625rem)", lineHeight: 1.6, overflowWrap: "anywhere" }}>
        {field.label}
      </dt>
      <dd className="accounting-field-preview">{field.placeholder || "—"}</dd>
    </dl>
  );
}

/* ------------------------------------------------------------- ردیف گرید */
export function GridTable({ form, rows }: { form: FormShellModel; rows: GridRow[] }) {
  const [selected, setSelected] = useState<Set<number>>(new Set());

  function toggle(n: number) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });
  }

  return (
    /* گریـد — هندسه از `table.tbl` نسخهٔ اصلی:
         • هدر چسبان (sticky) با bg sand و شعاع ۱۲px در دو گوشهٔ بالا
         • th: padding 5px 7px · font-weight 500 · muted · border-bottom 1px
         • td: padding 4px 7px · height 22px · خط پایین ۶۰٪ line
         • ردیف زوج: mint 45٪ (همان راه‌راه اصلی)
         • ستون «ردیف» ۳۰px با چک‌باکس ۱۵px و شعاع ۴٫۵px (RowMark) */
    <div
      // `.gwrap { overflow:auto; min-height:0 }` + پرکردن فضای آزاد زون گرید؛
      // بدون `flex-1` جدول فقط ارتفاع محتوا را می‌گرفت و پایین زون خالی می‌ماند.
      className="gwrap min-h-0 flex-1 overflow-auto"
      role="region"
      aria-label="جدول ردیف‌های فرم؛ پیمایش افقی و عمودی"
      tabIndex={0}
      // `direction:rtl` صریح: ترتیب ستون‌ها باید از **راست به چپ** باشد مثل نسخهٔ
      // .NET. ریشهٔ برنامه و <html> هر دو rtl هستند، ولی این تضمین می‌کند اگر
      // یک Provider/قاب بالادست جهت را عوض کند، گرید همچنان راست‌به‌چپ بماند.
      style={{ overscrollBehaviorX: "contain", overscrollBehaviorY: "auto", direction: "rtl" }}
    >
      <table
        className="accounting-data-table w-full border-collapse"
        style={{ fontSize: "var(--fs-cell, 0.75rem)" }}
      >
        <thead>
          <tr>
            {form.gridColumns.map((col, i, arr) => (
              <th
                scope="col"
                key={col.key}
                className={cn(
                  "sticky top-0 z-[1] whitespace-nowrap border-b border-line bg-sand text-start font-medium text-muted",
                  col.numeric && "text-left"
                )}
                style={{
                  padding: "5px 7px",
                  width: col.width,
                  ...(i === 0 ? { borderStartStartRadius: 12 } : {}),
                  ...(i === arr.length - 1 ? { borderStartEndRadius: 12 } : {})
                }}
              >
                {col.title}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row) => {
            const isSel = selected.has(row.rowNumber);
            return (
              <tr
                key={row.rowNumber}
                style={{ height: 22, lineHeight: 1.6 }}
                className={cn(
                  "transition-colors",
                  isSel
                    ? "bg-mint/60"
                    : "hover:bg-mint/25 [&:nth-child(even)]:bg-mint/45 [&:nth-child(even)]:hover:bg-mint/60"
                )}
              >
                {form.gridColumns.map((col) =>
                    col.key === "row" ? (
                      // ستون «ردیف» در نسخهٔ اصلی همان `td.sel` است: فقط چک‌باکس،
                      // بدون شماره — عرض ۳۰px و پدینگ ۴px ۶px؛ ستون جداگانه‌ای
                      // برای انتخاب وجود ندارد.
                      <td
                        key={col.key}
                        className="sel"
                        style={{ width: 30, padding: "4px 6px", height: 22, textAlign: "center" }}
                      >
                        <Rsel checked={isSel} onChange={() => toggle(row.rowNumber)}
                              label={`انتخاب ردیف ${row.rowNumber}`} />
                      </td>
                    ) : col.key === "status" ? (
                      // `text-align:start` = راست در RTL — پیل وضعیت مثل نسخهٔ .NET
                      // از لبهٔ شروع سلول می‌آید، نه چسبیده به چپ.
                      <td
                        key={col.key}
                        style={{
                          padding: "0 7px",
                          height: 22,
                          lineHeight: 1.6,
                          textAlign: "start",
                          whiteSpace: "nowrap"
                        }}
                      >
                        <StatusBadge status={row.status} />
                      </td>
                    ) : (
                      <td
                        key={col.key}
                        className={cn(
                          "overflow-hidden text-ellipsis whitespace-nowrap text-ink-soft",
                          col.numeric && "text-left num"
                        )}
                        style={{
                          padding: "0 7px",
                          height: 22,
                          lineHeight: 1.6,
                          borderBottom:
                            "1px solid color-mix(in srgb, hsl(var(--line)) 60%, transparent)"
                        }}
                      >
                        {row.cells[col.key] ?? "—"}
                      </td>
                    )
                  )}
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={form.gridColumns.length}
                className="text-center text-xs text-muted"
                style={{ padding: "10px 7px" }}
              >
                ردیفی وجود ندارد — «+ ردیف» را بزنید (نسخهٔ ۲ فقط نمایشی است).
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

/**
 * چک‌باکس ردیف — عیناً `RowMark` نسخهٔ اصلی:
 *   ضلع ۱۵px · شعاع ۴٫۵px · حاشیه ۱٫۵px · تیک ۱٫۸px
 * رنگ‌ها: فعال forest با تیک lime؛ غیرفعال cream با حاشیهٔ moss/forest.
 */
function Rsel({ checked, onChange, label }: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className="relative inline-flex items-center justify-center align-middle transition-colors"
      style={{
        inlineSize: 15,
        blockSize: 15,
        boxSizing: "border-box",
        border: `1.5px solid ${checked ? "hsl(var(--forest))" : "color-mix(in srgb, hsl(var(--moss)) 82%, hsl(var(--forest)))"}`,
        borderRadius: 4.5,
        background: checked ? "hsl(var(--forest))" : "hsl(var(--cream))"
      }}
    >
      <svg
        viewBox="0 0 15 15"
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: -1.5,
          inlineSize: 15,
          blockSize: 15,
          overflow: "visible",
          fill: "none",
          stroke: "hsl(var(--lime))",
          strokeWidth: 1.8,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          opacity: checked ? 1 : 0,
          transform: checked ? "scale(1)" : "scale(.72)",
          transition: "opacity .12s ease, transform .12s ease"
        }}
      >
        <path d="M3.5 8.2l2.6 2.6 5.4-6" />
      </svg>
    </button>
  );
}

export function StatusBadge({ status }: { status: GridRow["status"] }) {
  const tone = status === "approved" ? "good" : status === "closed" ? "neutral" : status === "draft" ? "warn" : "forest";
  // پیل وضعیت داخل سلول — فشرده تا ارتفاع ردیف ۲۲px بماند (مثل اصلی)
  return (
    <Badge tone={tone} className="!py-0 leading-[1.6]" style={{ fontSize: "0.625rem" }}>
      {statusLabel(status)}
    </Badge>
  );
}

/* ------------------------------------------------------------- جدول کلید/مقدار */
export function MiniTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="accounting-history-table rounded-xl border border-line">
      <table className="w-full table-fixed border-collapse text-xs">
        <caption className="sr-only">رویدادهای نمونه؛ سابقهٔ واقعی نیست</caption>
        <thead>
          <tr className="border-b border-line bg-sand/50 text-right text-2xs text-muted">
            {columns.map((c) => (
              <th scope="col" key={c} className="px-3 py-1.5 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line/60 last:border-0 hover:bg-mint/25">
              {row.map((cell, j) => (
                <td key={j} className={cn("px-3 py-1.5 text-ink-soft", j > 0 && "num")}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------- استفاده از عرض ریل */
export function useNarrow(breakpoint = 1024) {
  const [narrow, setNarrow] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );
  const ref = useRef<number>(0);
  useEffect(() => {
    function onResize() {
      if (ref.current && performance.now() - ref.current < 120) return;
      ref.current = performance.now();
      setNarrow(window.innerWidth < breakpoint);
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);
  return narrow;
}

export { ArrowLeftRight };
