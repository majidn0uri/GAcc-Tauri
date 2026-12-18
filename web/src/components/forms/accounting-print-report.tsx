import type { FormShellModel, GridRow } from "@/types/models";
import { statusLabel } from "@/data/demo";

/** Current model only: no hidden fetch, fabricated totals or approved-document claim. */
export function AccountingPrintReport({ form, rows, activeTab }: { form: FormShellModel; rows: GridRow[]; activeTab: string }) {
  const supported = activeTab === "fields" || activeTab === "rows";
  return <article className="accounting-print-report" aria-label="گزارش چاپی نمای جاری">
    <style data-print-context>{`@media print { @page accounting-report { @top-right { content: ${JSON.stringify(form.code)} " · نمایشی — سند مالی تأییدشده نیست"; } } }`}</style>
    <h1>{form.title}</h1>
    <p><bdi>{form.code}</bdi> · {form.section} · {form.tabs.find(tab => tab.key === activeTab)?.label ?? activeTab}</p>
    <p className="print-notice">نسخهٔ نمایشی — سند مالی تأییدشده نیست. فقط داده‌های موجود در مدل همین نما چاپ می‌شوند.</p>
    {supported ? <>
      <h2>مشخصات و راهنمای فیلدها</h2>
      <dl>{form.fields.map((field, i) => <div key={i}><dt>{field.label}</dt><dd>{field.placeholder || "—"}</dd></div>)}</dl>
      {activeTab === "rows" && <>
        <h2>ردیف‌های موجود در نما</h2>
        <table><caption>{rows.length} ردیف · بدون محاسبهٔ جمع مالی</caption>
          <thead><tr>{form.gridColumns.map(col => <th scope="col" key={col.key}>{col.title}</th>)}</tr></thead>
          <tbody>{rows.map(row => <tr key={row.rowNumber}>{form.gridColumns.map(col => <td key={col.key}>{col.key === "row" ? row.rowNumber : col.key === "status" ? statusLabel(row.status) : row.cells[col.key] ?? "—"}</td>)}</tr>)}</tbody>
        </table>
        {rows.length === 0 && <p>هیچ ردیفی در مدل این نما موجود نیست.</p>}
      </>}
    </> : <p>چاپ جزئیات این تب هنوز پیاده‌سازی نشده است؛ برای چاپ مشخصات یا ردیف‌ها همان تب را باز کنید.</p>}
    <footer>چاپ نمای جاری · وضعیت تب و داده‌ها با ورود به حالت چاپ تغییر نمی‌کند.</footer>
  </article>;
}
