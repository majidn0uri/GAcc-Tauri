//! پایگاه‌دادهٔ محلی SQLite — ردیف‌های گرید و دفتر رویداد.

use crate::AuditEntry;
use rusqlite::{params, Connection};
use std::path::Path;

/// باز کردن (یا ساختن) پایگاه‌داده و اجرای مهاجرت اولیه.
pub fn open(path: &Path) -> rusqlite::Result<Connection> {
    let conn = Connection::open(path)?;
    conn.pragma_update(None, "journal_mode", "WAL")?;
    conn.pragma_update(None, "foreign_keys", "ON")?;
    conn.execute_batch(
        r#"
        CREATE TABLE IF NOT EXISTS grid_rows (
            form_code  TEXT    NOT NULL,
            row_number INTEGER NOT NULL,
            payload    TEXT    NOT NULL,
            updated_at TEXT    NOT NULL DEFAULT (datetime('now')),
            PRIMARY KEY (form_code, row_number)
        );
        CREATE TABLE IF NOT EXISTS audit_log (
            id     INTEGER PRIMARY KEY AUTOINCREMENT,
            at     TEXT NOT NULL DEFAULT (datetime('now')),
            event  TEXT NOT NULL,
            detail TEXT NOT NULL
        );
        "#,
    )?;
    Ok(conn)
}

/// جایگزینی کامل ردیف‌های یک فرم در یک تراکنش.
pub fn save_rows(
    conn: &Connection,
    code: &str,
    rows: &[serde_json::Value],
) -> rusqlite::Result<()> {
    let tx = conn.unchecked_transaction()?;
    tx.execute("DELETE FROM grid_rows WHERE form_code = ?1", params![code])?;
    {
        let mut stmt = tx.prepare(
            "INSERT INTO grid_rows (form_code, row_number, payload) VALUES (?1, ?2, ?3)",
        )?;
        for (index, row) in rows.iter().enumerate() {
            stmt.execute(params![code, (index + 1) as i64, row.to_string()])?;
        }
    }
    tx.commit()
}

/// خواندن ردیف‌ها به ترتیب شماره.
pub fn load_rows(conn: &Connection, code: &str) -> rusqlite::Result<Vec<serde_json::Value>> {
    let mut stmt =
        conn.prepare("SELECT payload FROM grid_rows WHERE form_code = ?1 ORDER BY row_number")?;
    let rows = stmt
        .query_map(params![code], |row| {
            let raw: String = row.get(0)?;
            Ok(serde_json::from_str(&raw).unwrap_or(serde_json::Value::Null))
        })?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    Ok(rows)
}

/// ثبت یک رویداد در دفتر حسابرسی.
pub fn audit(conn: &Connection, event: &str, detail: &str) -> rusqlite::Result<()> {
    conn.execute(
        "INSERT INTO audit_log (event, detail) VALUES (?1, ?2)",
        params![event, detail],
    )?;
    Ok(())
}

/// آخرین رویدادها، تازه‌ترین اول.
pub fn recent_audit(conn: &Connection, limit: u32) -> rusqlite::Result<Vec<AuditEntry>> {
    let mut stmt =
        conn.prepare("SELECT at, event, detail FROM audit_log ORDER BY id DESC LIMIT ?1")?;
    let entries = stmt
        .query_map(params![limit], |row| {
            Ok(AuditEntry {
                at: row.get(0)?,
                event: row.get(1)?,
                detail: row.get(2)?,
            })
        })?
        .collect::<rusqlite::Result<Vec<_>>>()?;
    Ok(entries)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn memory() -> Connection {
        let conn = Connection::open_in_memory().unwrap();
        conn.execute_batch(
            "CREATE TABLE grid_rows (form_code TEXT NOT NULL, row_number INTEGER NOT NULL, payload TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (form_code, row_number));
             CREATE TABLE audit_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL DEFAULT (datetime('now')), event TEXT NOT NULL, detail TEXT NOT NULL);",
        )
        .unwrap();
        conn
    }

    #[test]
    fn save_and_load_roundtrip() {
        let conn = memory();
        let rows = vec![
            serde_json::json!({"c1": "الف"}),
            serde_json::json!({"c1": "ب"}),
        ];
        save_rows(&conn, "BGT-AGR-01", &rows).unwrap();
        let loaded = load_rows(&conn, "BGT-AGR-01").unwrap();
        assert_eq!(loaded.len(), 2);
        assert_eq!(loaded[0]["c1"], "الف");
    }

    #[test]
    fn audit_records_newest_first() {
        let conn = memory();
        audit(&conn, "a", "one").unwrap();
        audit(&conn, "b", "two").unwrap();
        let entries = recent_audit(&conn, 10).unwrap();
        assert_eq!(entries.len(), 2);
        assert_eq!(entries[0].event, "b");
    }
}
