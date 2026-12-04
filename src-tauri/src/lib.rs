//! هستهٔ Rust اپ ویندوز GAcc — Tauri 2.
//!
//! لایه‌های این crate:
//! - `catalog`  : کاتالوگ فرم‌ها (همان ۸ فرم نسخهٔ .NET) برای اعتبارسنجی سمت هسته
//! - `db`       : پایگاه‌دادهٔ محلی SQLite (ردیف‌های گرید + دفتر رویداد)
//! - فرمان‌ها   : پل `invoke` بین React و Rust

mod catalog;
mod db;

use serde::Serialize;
use std::sync::Mutex;
use tauri::State;

/// وضعیت مشترک اپ — اتصال SQLite پشت Mutex.
pub struct AppState {
    pub db: Mutex<rusqlite::Connection>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    pub name: String,
    pub version: String,
    pub arch: String,
    pub os: String,
    pub db_path: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FormSummary {
    pub code: String,
    pub title: String,
    pub section: String,
    pub field_count: usize,
    pub rule_count: usize,
}

/// اطلاعات اپ و پایگاه‌داده — صفحهٔ تنظیمات همین را می‌خواند.
#[tauri::command]
fn app_info(state: State<'_, AppState>) -> Result<AppInfo, String> {
    let path = state
        .db
        .lock()
        .map_err(|_| "lock poisoned".to_string())?
        .path()
        .unwrap_or(":memory:")
        .to_string();
    Ok(AppInfo {
        name: "GAcc".into(),
        version: env!("CARGO_PKG_VERSION").into(),
        arch: std::env::consts::ARCH.into(),
        os: "windows".into(),
        db_path: path,
    })
}

/// پاسخ سلامت هسته — «pong از Rust 2.0.0».
#[tauri::command]
fn sidecar_ping() -> String {
    format!("pong از Rust {}", env!("CARGO_PKG_VERSION"))
}

/// خلاصهٔ یک فرم از کاتالوگ هسته؛ کد ناشناس خطا می‌دهد.
#[tauri::command]
fn open_form(code: String) -> Result<FormSummary, String> {
    catalog::find(&code)
        .map(|form| FormSummary {
            code: form.code.into(),
            title: form.title.into(),
            section: form.section.into(),
            field_count: form.field_count,
            rule_count: form.rule_count,
        })
        .ok_or_else(|| format!("فرم با کد «{code}» در کاتالوگ هسته نیست"))
}

/// ذخیرهٔ ردیف‌های گرید یک فرم؛ تعداد ردیف ذخیره‌شده را برمی‌گرداند.
#[tauri::command]
fn save_grid_rows(
    state: State<'_, AppState>,
    code: String,
    rows: Vec<serde_json::Value>,
) -> Result<usize, String> {
    if catalog::find(&code).is_none() {
        return Err(format!("فرم با کد «{code}» در کاتالوگ هسته نیست"));
    }
    let conn = state.db.lock().map_err(|_| "lock poisoned".to_string())?;
    db::save_rows(&conn, &code, &rows).map_err(|e| e.to_string())?;
    db::audit(&conn, "grid.save", &format!("{code} · {} ردیف", rows.len()))
        .map_err(|e| e.to_string())?;
    Ok(rows.len())
}

/// خواندن ردیف‌های ذخیره‌شدهٔ یک فرم.
#[tauri::command]
fn load_grid_rows(state: State<'_, AppState>, code: String) -> Result<Vec<serde_json::Value>, String> {
    let conn = state.db.lock().map_err(|_| "lock poisoned".to_string())?;
    db::load_rows(&conn, &code).map_err(|e| e.to_string())
}

#[derive(Serialize)]
pub struct AuditEntry {
    pub at: String,
    pub event: String,
    pub detail: String,
}

/// آخرین رویدادهای دفتر حسابرسی محلی.
#[tauri::command]
fn audit_log(state: State<'_, AppState>, limit: Option<u32>) -> Result<Vec<AuditEntry>, String> {
    let conn = state.db.lock().map_err(|_| "lock poisoned".to_string())?;
    db::recent_audit(&conn, limit.unwrap_or(20).min(200)).map_err(|e| e.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // اجرای تک‌نمونه‌ای: پنجرهٔ موجود را جلو بیاور
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            use tauri::Manager;
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.set_focus();
                let _ = window.unminimize();
            }
        }))
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            use tauri::Manager;
            let data_dir = app
                .path()
                .app_data_dir()
                .map_err(|e| format!("مسیر دادهٔ اپ پیدا نشد: {e}"))?;
            std::fs::create_dir_all(&data_dir)?;
            let conn = db::open(&data_dir.join("gacc.db"))
                .map_err(|e| format!("باز کردن پایگاه‌داده شکست خورد: {e}"))?;
            app.manage(AppState {
                db: Mutex::new(conn),
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            app_info,
            sidecar_ping,
            open_form,
            save_grid_rows,
            load_grid_rows,
            audit_log
        ])
        .run(tauri::generate_context!())
        .expect("خطای اجرای GAcc");
}
