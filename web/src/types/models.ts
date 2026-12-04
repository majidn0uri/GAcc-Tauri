/**
 * قراردادهای دادهٔ دامنه — معادل دقیق مدل‌های GAcc.Forms در نسخهٔ .NET
 * (FormShellModel، FormField، GridColumnSpec، …) تا هر دو نسخهٔ وب و دسکتاپ
 * از یک زبان داده حرف بزنند.
 */

export type FieldKind = "number" | "select" | "text" | "date" | "upload";

export interface FormField {
  label: string;
  kind: FieldKind;
  placeholder: string;
  required?: boolean;
  options?: string[];
}

export interface FormTab {
  key: string;
  label: string;
  badge?: string;
  pinned?: boolean;
}

export interface SidebarItem {
  title: string;
  code: string;
}

export interface SidebarGroup {
  title: string;
  icon: string;
  items: SidebarItem[];
  expanded?: boolean;
}

export interface GridColumnSpec {
  key: string;
  title: string;
  numeric?: boolean;
  width?: string;
}

export type RuleSeverity = "warning" | "error" | "info";

export interface RuleItem {
  text: string;
  severity?: RuleSeverity;
}

export interface FlowStep {
  title: string;
  done?: boolean;
  current?: boolean;
}

export type KpiTone = "neutral" | "good" | "warning";

export interface KpiItem {
  label: string;
  value: string;
  tone?: KpiTone;
}

export interface FormShellModel {
  code: string;
  title: string;
  section: string;
  status: string;
  kpis: KpiItem[];
  tabs: FormTab[];
  groups: SidebarGroup[];
  fields: FormField[];
  gridColumns: GridColumnSpec[];
  rules: RuleItem[];
  flow: FlowStep[];
  documentTitle: string;
  sectionFormCount: number;
}

export interface UnitInfo {
  /** عنوان نمایشی واحد — «واحد ۱» */
  title: string;
  /** کلید پایدار بخش — «بودجه و اعتبارات» */
  sectionKey: string;
  /** کد نخستین فرم همان بخش */
  code: string;
  count: number;
}

export interface FormSectionInfo {
  title: string;
  code: string;
  count: number;
}

/** ردیف نمونهٔ نمایشی گرید — نسخهٔ ۲ فقط نمایش می‌دهد. */
export interface GridRow {
  rowNumber: number;
  cells: Record<string, string>;
  status?: "draft" | "circulating" | "approved" | "closed";
}

export interface LedgerEntry {
  id: string;
  date: string;
  account: string;
  description: string;
  debit: number;
  credit: number;
}

export interface MonthlySeries {
  month: string;
  income: number;
  expense: number;
}
