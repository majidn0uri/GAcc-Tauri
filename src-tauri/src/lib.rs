//! هستهٔ Rust اپ ویندوز GAcc — Tauri 2.
//!
//! لایه‌ها:
//! - `gacc-core` (crate جدا) : کاتالوگ فرم‌ها + SQLite محلی — بدون وابستگی به Tauri
//! - این crate               : فرمان‌های `invoke` بین React و Rust + راه‌اندازی پنجره

// منطق دامنه در crate مستقل `gacc-core` است تا تست‌ها بدون Tauri اجرا شوند.
mod startup_layout;

use gacc_core::{catalog, db};
pub use gacc_core::AuditEntry;

use serde::Serialize;
use std::sync::Mutex;
use tauri::State;

/// Opt-in test handshake: numeric DOM geometry only, never content or account data.
#[derive(serde::Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct AdaptiveDomReport {
    root_children: u32,
    visible_elements: u32,
    viewport_width: u32,
    viewport_height: u32,
    document_width: u32,
}

#[tauri::command]
fn adaptive_dom_ready(report: AdaptiveDomReport) -> Result<(), String> {
    if let Some(path) = std::env::var_os("GACC_LAYOUT_DOM_REPORT") {
        let payload = serde_json::to_vec(&report).map_err(|e| e.to_string())?;
        // Atomic publication so the probe cannot read a half-written JSON payload.
        let path = std::path::PathBuf::from(path);
        let temp = path.with_extension("tmp");
        std::fs::write(&temp, payload).map_err(|e| e.to_string())?;
        std::fs::rename(temp, path).map_err(|e| e.to_string())?;
    }
    Ok(())
}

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

/// آخرین رویدادهای دفتر حسابرسی محلی.
#[tauri::command]
fn audit_log(state: State<'_, AppState>, limit: Option<u32>) -> Result<Vec<AuditEntry>, String> {
    let conn = state.db.lock().map_err(|_| "lock poisoned".to_string())?;
    db::recent_audit(&conn, limit.unwrap_or(20).min(200)).map_err(|e| e.to_string())
}


/// باز کردن پایگاه‌دادهٔ محلی در مسیر دادهٔ اپ (با گزارش خطای دقیق).
fn open_database(app: &tauri::App) -> Result<rusqlite::Connection, String> {
    use tauri::Manager;
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("app_data_dir: {e}"))?;
    std::fs::create_dir_all(&data_dir).map_err(|e| format!("create_dir_all {data_dir:?}: {e}"))?;
    db::open(&data_dir.join("gacc.db")).map_err(|e| format!("db::open: {e}"))
}

/// نوشتن خطای راه‌اندازی در فایل کنار پایگاه‌داده تا کاربر بتواند بفرستد.
fn log_setup_error(app: &tauri::App, err: &str) {
    use tauri::Manager;
    if let Ok(dir) = app.path().app_data_dir() {
        let _ = std::fs::create_dir_all(&dir);
        let _ = std::fs::write(
            dir.join("startup-error.log"),
            format!("{}  {}\n", chrono_now(), err),
        );
    }
}

fn chrono_now() -> String {
    // بدون وابستگی زمانی: فقط زمان یونیکس
    match std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH) {
        Ok(d) => format!("unix={}", d.as_secs()),
        Err(_) => "unix=?".to_string(),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .setup(|app| {
            use tauri::Manager;

            // اگر پایگاه‌داده ساخته نشد، اپ نباید بی‌صدا بسته شود؛
            // به‌جای آن با پایگاه‌دادهٔ موقت در حافظه بالا می‌آید و خطا را ثبت می‌کند.
            let conn = match open_database(app) {
                Ok(conn) => conn,
                Err(err) => {
                    eprintln!("[gacc] database setup failed: {err}");
                    log_setup_error(app, &err);
                    rusqlite::Connection::open_in_memory()
                        .unwrap_or_else(|e| panic!("also in-memory db failed: {e}"))
                }
            };
            // ساخت جدول‌ها در حافظه هم لازم است
            let _ = conn.execute_batch(
                "CREATE TABLE IF NOT EXISTS grid_rows (form_code TEXT NOT NULL, row_number INTEGER NOT NULL, payload TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (form_code, row_number));
                 CREATE TABLE IF NOT EXISTS audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL DEFAULT (datetime('now')), event TEXT NOT NULL, detail TEXT NOT NULL);",
            );
            app.manage(AppState {
                db: Mutex::new(conn),
            });

            // Geometry queries may synchronously wait for the Windows event loop.
            // Never block setup before that loop can process native messages.
            if let Some(window) = app.get_webview_window("main") {
                std::thread::spawn(move || {
                    if let Err(error) = startup_layout::fit(&window) {
                        startup_layout::diagnostic(&format!("fit-error: {error}"));
                        eprintln!("[layout] native initial work-area fit failed: {error}");
                    }
                });
            }

            // پنجره در conf با visible:true می‌آید (هیچ‌وقت پنجرهٔ نامرئی نداریم).
            // این تایمر لایهٔ دفاعی است: اگر سیستم پنجره را پشت بقیه باز کند یا
            // hide() از جایی صدا زده شود، بعد از ۲ ثانیه حتما show+focus می‌شود.

            // شفافیت پنجره: `transparent:true` در tauri.conf.json است. روی
            // ویندوز این یعنی DWM پنجره را مات نمی‌کند و پیکسل‌های بیرونِ
            // منحنی ۱۴px قاب CSS واقعاً شفاف می‌مانند — همان رفتاری که WPF با
            // AllowsTransparency="True" داشت. اگر کسی روزی این را false کند،
            // CSS هرچقدر هم border-radius بدهد، گوشه‌ها تیز دیده می‌شوند.
            let handle = app.handle().clone();
            std::thread::spawn(move || {
                std::thread::sleep(std::time::Duration::from_secs(2));
                if let Some(win) = handle.get_webview_window("main") {
                    let visible = win.is_visible().unwrap_or(false);
                    if !visible {
                        eprintln!("[gacc] window still hidden after 2s - forcing show()");
                        let _ = win.show();
                    }
                    let _ = win.set_focus();
                }
            });
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            adaptive_dom_ready,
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
