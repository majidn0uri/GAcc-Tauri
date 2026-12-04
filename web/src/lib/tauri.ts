/**
 * لایهٔ پل به هستهٔ Rust (Tauri 2).
 * در مرورگر (وب/PWA) همهٔ این توابع بی‌صدا شکست می‌خورند و اپ با دادهٔ محلی ادامه می‌دهد.
 */

export function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

async function invoke<T>(cmd: string, args?: Record<string, unknown>): Promise<T | null> {
  if (!isTauri()) return null;
  try {
    const { invoke: tauriInvoke } = await import("@tauri-apps/api/core");
    return await tauriInvoke<T>(cmd, args);
  } catch (error) {
    console.warn(`[tauri] invoke("${cmd}") failed`, error);
    return null;
  }
}

export interface AppInfo {
  name: string;
  version: string;
  arch: string;
  os: "windows" | "web";
  dbPath: string;
}

export const api = {
  appInfo: () => invoke<AppInfo>("app_info"),
  sidecarPing: () => invoke<string>("sidecar_ping"),
  openForm: (code: string) =>
    invoke<{ code: string; title: string; section: string; fieldCount: number; ruleCount: number }>(
      "open_form",
      { code }
    ),
  saveGridRows: (code: string, rows: unknown[]) =>
    invoke<number>("save_grid_rows", { code, rows }),
  loadGridRows: (code: string) => invoke<unknown[]>("load_grid_rows", { code }),
  auditLog: (limit = 20) =>
    invoke<Array<{ at: string; event: string; detail: string }>>("audit_log", { limit })
};
