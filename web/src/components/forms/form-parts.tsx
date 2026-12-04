import { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight, CalendarDays, ChevronDown, Paperclip, Upload, Hash, Type, ListFilter
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/misc";
import { statusLabel } from "@/data/demo";
import type { FormField, FormShellModel, GridRow } from "@/types/models";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------- فیلد فرم */
const KIND_ICON = { number: Hash, text: Type, select: ListFilter, date: CalendarDays, upload: Upload } as const;

export function FieldControl({ field, span = 4 }: { field: FormField; span?: number }) {
  const Icon = KIND_ICON[field.kind];
  return (
    <div style={{ gridColumn: `span ${span} / span ${span}` }} className="min-w-0">
      <label className="field-label">
        {field.label}
        {field.required && <span className="req">*</span>}
      </label>
      {field.kind === "select" ? (
        <button
          type="button"
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-cream px-3 text-right text-xs text-muted/80 shadow-rest transition-colors hover:border-line-strong/60"
        >
          <Icon className="h-3.5 w-3.5 flex-none text-sage" />
          <span className="flex-1 truncate">{field.placeholder}</span>
          <ChevronDown className="h-3.5 w-3.5 flex-none text-sage" />
        </button>
      ) : field.kind === "upload" ? (
        <button
          type="button"
          className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong/60 bg-mint/40 text-xs text-forest transition-colors hover:bg-mint"
        >
          <Paperclip className="h-3.5 w-3.5" />
          {field.placeholder}
        </button>
      ) : (
        <div className="relative">
          <Input
            dir={field.kind === "number" || field.kind === "date" ? "ltr" : "rtl"}
            className={cn("text-xs", field.kind === "number" && "text-left num")}
            placeholder={field.placeholder === "—" ? "" : field.placeholder}
            inputMode={field.kind === "number" ? "decimal" : undefined}
            readOnly
          />
          <Icon className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sage/80" />
        </div>
      )}
    </div>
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
    <div className="overflow-auto rounded-xl border border-line">
      <table className="w-full min-w-[760px] border-collapse text-xs">
        <thead>
          <tr className="border-b border-line bg-sand/50 text-right text-2xs text-muted">
            <th className="w-11 px-2 py-2">
              <span className="sr-only">انتخاب</span>
            </th>
            {form.gridColumns
              .filter((c) => c.key !== "row")
              .map((col) => (
                <th key={col.key} className={cn("px-3 py-2 font-medium", col.numeric && "text-left")} style={{ width: col.width }}>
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
                className={cn(
                  "border-b border-line/60 transition-colors last:border-0",
                  isSel ? "bg-mint/60" : "hover:bg-mint/30"
                )}
              >
                <td className="px-2 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={isSel}
                    onChange={() => toggle(row.rowNumber)}
                    className="h-3.5 w-3.5 accent-forest"
                    aria-label={`انتخاب ردیف ${row.rowNumber}`}
                  />
                </td>
                <td className="px-3 py-2 text-2xs text-muted num" style={{ width: "44px" }}>
                  {row.rowNumber.toLocaleString("fa-IR")}
                </td>
                {form.gridColumns
                  .filter((c) => c.key !== "row")
                  .map((col) =>
                    col.key === "status" ? (
                      <td key={col.key} className="px-3 py-2">
                        <StatusBadge status={row.status} />
                      </td>
                    ) : (
                      <td
                        key={col.key}
                        className={cn("truncate px-3 py-2 text-ink-soft", col.numeric && "text-left num")}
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
              <td colSpan={form.gridColumns.length} className="px-3 py-10 text-center text-xs text-muted">
                ردیفی وجود ندارد — «+ ردیف» را بزنید (نسخهٔ ۲ فقط نمایشی است).
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function StatusBadge({ status }: { status: GridRow["status"] }) {
  const tone = status === "approved" ? "good" : status === "closed" ? "neutral" : status === "draft" ? "warn" : "forest";
  return <Badge tone={tone}>{statusLabel(status)}</Badge>;
}

/* ------------------------------------------------------------- جدول کلید/مقدار */
export function MiniTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b border-line bg-sand/50 text-right text-2xs text-muted">
            {columns.map((c) => (
              <th key={c} className="px-3 py-1.5 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-line/60 last:border-0 hover:bg-mint/25">
              {row.map((cell, j) => (
                <td key={j} className={cn("truncate px-3 py-1.5 text-ink-soft", j > 0 && "num")}>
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
